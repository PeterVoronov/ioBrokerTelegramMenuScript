const git = require('isomorphic-git');
const core = require('@actions/core');
const path = require('path');
const fs = require('fs');
const glob = require('glob');

const extensionIdRegExp = /^\s*extensionId\s*=\s*'(.+)'[,;]\s*$/m,
  distributiveIdRegExp = /^\s*\*\s+Distributive Id:\s*(.*)\s*$/m,
  extensionTypeRegExp = /^\s+extensionType\s*=\s*'(.+)'[,;]\s*$/m,
  distributiveTypeRegExp = /^\s*\*\s+Distributive Type:\s*(.*)\s*$/m,
  scriptNameRegExp = /^\s*\*\s+Script Name:\s*(.*)\s*$/m,
  versionRegExp = /^\s*\*\s+Version:\s*(\d+\.\d+\.\d+)\s*$/m,
  updatedRegExp = /^\s*\*\s+Last Updated:\s*(\d{4}-\d{2}-\d{2})\s*$/m,
  mainScriptVersionRegExp = /^\s*\*\s+Main Script Version:\s*(\d+\.\d+\.\d+)\s*$/m,
  downgradableToRegExp = /^\s*\*\s+Downgradable To:\s*(\d+\.\d+\.\d+)\s*$/m,
  extensionIconRegExp = /^\s+extensionIcon\s*=\s*'(.+)'[,;]\s*$/m,
  authorRegExp = /^\s*\*\s+Author:\s*(.*)\s*$/m,
  descriptionShortRegExp = /^\s*\*\s+Description Short:\s*(.*)\s*$/m,
  distributiveSections = {
    core: {
      pattern: '*.js',
      attributes: {
        id: distributiveIdRegExp,
        type: distributiveTypeRegExp,
        name: scriptNameRegExp,
        version: versionRegExp,
        updated: updatedRegExp,
        downgradableTo: downgradableToRegExp,
        author: authorRegExp,
        description: descriptionShortRegExp,
      },
    },
    extensions: {
      pattern: 'extensions/*/*.js',
      attributes: {
        id: extensionIdRegExp,
        type: extensionTypeRegExp,
        name: scriptNameRegExp,
        version: versionRegExp,
        updated: updatedRegExp,
        mainScriptVersion: mainScriptVersionRegExp,
        downgradableTo: downgradableToRegExp,
        icon: extensionIconRegExp,
        author: authorRegExp,
        description: descriptionShortRegExp,
      },
    },
  },
  distributiveFileName = 'distributive.json',
  dir = process.cwd();

/**
 * Gather information about `scripts` from code for the given section of `distributive.json`.
 * @param {string} sectionId - The id of the section to gather information about scripts.
 * @param {string[]} scriptsArray - The array of scripts to gather information about.
 * @param {Object[]} scriptsInfo - The array of objects to store information about scripts.
 * @param {function} callback - The callback function to call after gathering information about scripts.
 * @returns {void}
 **/
function gatherScriptsInfo(sectionId, scriptsArray, scriptsInfo, callback) {
  if (scriptsArray.length > 0) {
    const scriptFile = scriptsArray.shift();
    fs.access(scriptFile, fs.constants.R_OK, (error) => {
      if (error) {
        return gatherScriptsInfo(sectionId, scriptsArray, scriptsInfo, callback);
      } else {
        const scriptFileName = path.basename(scriptFile),
          scriptDirName =
            sectionId === 'extensions'
              ? path.relative(path.resolve('extensions'), path.resolve(path.dirname(scriptFile)))
              : '';
        if (!scriptDirName.includes(path.sep)) {
          fs.readFile(scriptFile, (error, data) => {
            if (error) {
              core.notice(`Can't read script file ${scriptFile}.`);
            } else {
              const scriptInfo = {},
                attributesParseRegExps = distributiveSections[sectionId]['attributes'],
                attributesToParse = Object.keys(attributesParseRegExps);
              attributesToParse.forEach((regExpId) => {
                const regExp = attributesParseRegExps[regExpId];
                const regExpMatch = regExp.exec(data);
                if (regExpMatch && regExpMatch.length === 2 && regExpMatch[1]) {
                  scriptInfo[regExpId] = regExpMatch[1];
                }
              });
              if (attributesToParse.length === Object.keys(scriptInfo).length) {
                if (sectionId === 'extensions') {
                  scriptInfo['external'] = false;
                  scriptInfo['path'] = scriptDirName;
                }
                scriptInfo['script'] = scriptFileName;
                scriptsInfo.push(scriptInfo);
              } else {
                core.notice(`Can't add script - not all attributes is defined.`);
              }
            }
            return gatherScriptsInfo(sectionId, scriptsArray, scriptsInfo, callback);
          });
        } else {
          core.notice(`Wrong structure of extension file ${scriptFile}.`);
          return gatherScriptsInfo(sectionId, scriptsArray, scriptsInfo, callback);
        }
      }
    });
  } else {
    callback(scriptsInfo);
  }
}

/**
 * Process sections of `distributive.json` file and prepare commit message.
 * @param {string[]} sections - The array of sections to process.
 * @param {Object} distributive - The object to store information about scripts.
 * @param {string[]} commitMessageLines - The array of lines to store commit message.
 * @param {function} callback - The callback function to call after processing sections.
 * @returns {void}
 **/
function processDistributiveSections(sections, distributive, commitMessageLines, callback) {
  if (sections.length > 0) {
    const sectionId = sections.shift(),
      section = distributiveSections[sectionId];
    glob.glob(section['pattern'], (error, scriptsArray) => {
      if (error) {
        core.notice(`Can't find scripts by pattern '${section['pattern']}'. Error is ${JSON.stringify(error)}.`);
        return processDistributiveSections(sections, distributive, commitMessageLines, callback);
      } else {
        gatherScriptsInfo(sectionId, scriptsArray, [], (scriptsInfo) => {
          const sectionFilesDesc = sectionId === 'core' ? 'core files' : sectionId,
            distributiveSectionList = distributive[sectionId]?.['list'],
            commitSectionMessageLines = [];
          if (Array.isArray(distributiveSectionList)) {
            const distributiveScriptsIds = distributiveSectionList.map((script) => script['id']),
              scriptsInfoIds = scriptsInfo.map((script) => script['id']);
            const scriptsAdded = scriptsInfo.filter((script) => !distributiveScriptsIds.includes(script['id'])),
              scriptsRemained = scriptsInfo.filter((script) => distributiveScriptsIds.includes(script['id'])),
              scriptsRemoved = distributiveSectionList.filter((script) => !scriptsInfoIds.includes(script['id']));
            if (scriptsAdded.length) {
              commitSectionMessageLines.push(`  - new ${sectionFilesDesc} are added:`);
              scriptsAdded.forEach((script) => {
                commitSectionMessageLines.push(`    - ${script['name']}`);
                commitSectionMessageLines.push(`      - ${script['id']}`);
                commitSectionMessageLines.push(`      - ${script['version']}`);
                commitSectionMessageLines.push(`      - ${script['description']}`);
              });
            }
            if (scriptsRemoved.length) {
              commitSectionMessageLines.push(`  - some ${sectionFilesDesc} are removed:`);
              scriptsRemoved.forEach((script) => {
                commitSectionMessageLines.push(`    - ${script['name']}`);
                commitSectionMessageLines.push(`      - ${script['id']}`);
                commitSectionMessageLines.push(`      - ${script['version']}`);
                commitSectionMessageLines.push(`      - ${script['description']}`);
              });
            }
            if (scriptsRemained.length) {
              const commitRemainedScriptsMessageLines = [];
              scriptsRemained.forEach((script) => {
                const commitForScriptMessageLines = [];
                const distributiveScript = distributiveSectionList.find(
                  (distributiveScript) => distributiveScript['id'] === script['id'],
                );
                Object.keys(script).forEach((key) => {
                  if (key !== 'id') {
                    if (distributiveScript[key] !== script[key]) {
                      if (commitForScriptMessageLines.length === 0) {
                        commitForScriptMessageLines.push(`    - ${script['name']} with id: ${script['id']}`);
                      }
                      commitForScriptMessageLines.push(`      - ${key}: ${distributiveScript[key]} -> ${script[key]}`);
                    }
                  }
                });
                if (commitForScriptMessageLines.length > 0) {
                  if (commitRemainedScriptsMessageLines.length === 0) {
                    commitRemainedScriptsMessageLines.push(`  - some ${sectionFilesDesc} are updated:`);
                  }
                  commitRemainedScriptsMessageLines.push(...commitForScriptMessageLines);
                }
              });
              if (commitRemainedScriptsMessageLines.length > 0) {
                commitSectionMessageLines.push(...commitRemainedScriptsMessageLines);
              }
            }
            if (commitSectionMessageLines.length > 0) {
              commitMessageLines.push(`- ${sectionFilesDesc}:`, ...commitSectionMessageLines);
              distributive[sectionId]['list'] = scriptsInfo;
            }
          } else {
            core.notice(`Can't find '${sectionId}:list' key in distributive file.`);
          }
          return processDistributiveSections(sections, distributive, commitMessageLines, callback);
        });
      }
    });
  } else {
    callback(distributive, commitMessageLines);
  }
}

/**
 * Run the action.
 * @returns {void}
 **/
async function run() {
  let gitUserName = core.getInput('git_user_name');
  if (!gitUserName) gitUserName = 'github-actions';
  let gitUserMail = core.getInput('git_user_mail');
  if (!gitUserMail) gitUserMail = 'github-actions@github.com';
  let isDryRun = core.getInput('dry_run');
  if (!isDryRun || isDryRun !== 'true') {
    isDryRun = false;
  } else {
    isDryRun = true;
  }
  fs.readFile(distributiveFileName, (error, data) => {
    if (error) {
      if (isDryRun) {
        core.notice(`Can't read distributive file '${distributiveFileName}'.` + ` Error is ${JSON.stringify(error)}.`);
        core.setOutput('is_dry_run_successful', 'false');
      } else {
        core.error(`Can't read distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`);
        core.setFailed(`Can't read distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`);
      }
    } else {
      let distributiveOrigin = {};
      try {
        distributiveOrigin = JSON.parse(data);
      } catch (error) {
        if (isDryRun) {
          core.notice(`Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`);
          core.setOutput('is_dry_run_successful', 'false');
        } else {
          core.error(`Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`);
          core.setFailed(`Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`);
        }
      }
      processDistributiveSections(
        Object.keys(distributiveSections),
        distributiveOrigin,
        [],
        (distributive, commitMessageLines) => {
          const distributiveString = JSON.stringify(distributive, null, 2);
          if (commitMessageLines.length > 0) {
            commitMessageLines.unshift('`distributive.json` file is updated:');
            fs.writeFile(distributiveFileName, distributiveString, (error) => {
              if (error) {
                if (isDryRun) {
                  core.notice(
                    `Can't write distributive file '${distributiveFileName}'.` + ` Error is ${JSON.stringify(error)}.`,
                  );
                  core.setOutput('is_dry_run_successful', 'false');
                } else {
                  core.error(
                    `Can't write distributive file '${distributiveFileName}'.` + ` Error is ${JSON.stringify(error)}.`,
                  );
                  core.setFailed(
                    `Can't write distributive file '${distributiveFileName}'.` + ` Error is ${JSON.stringify(error)}.`,
                  );
                }
              } else {
                const commitMessage = commitMessageLines.join('\n');
                core.notice(`Distributive file '${distributiveFileName}' is successfully updated.`);
                if (isDryRun) {
                  console.log(`Commit message is:\n${commitMessage}`);
                  core.setOutput('is_dry_run_successful', 'true');
                } else {
                  git
                    .add({fs, dir, filepath: distributiveFileName})
                    .then((result) => {
                      core.notice(
                        `${distributiveFileName} is successfully added. Result is:\n${JSON.stringify(result)}`,
                      );
                      git
                        .commit({
                          fs,
                          dir,
                          author: {name: gitUserName, email: gitUserMail},
                          message: commitMessage,
                        })
                        .then((result) => {
                          core.notice(`Commit is successfully made. Result is:\n${JSON.stringify(result)}`);
                          core.setOutput('is_commit_available', 'true');
                        })
                        .catch((error) => {
                          core.error(`Can't make commit. Error is ${JSON.stringify(error)}.`);
                          core.setFailed(`Can't make commit. Error is ${JSON.stringify(error)}.`);
                        });
                    })
                    .catch((error) => {
                      core.error(
                        `Can't add distributive file '${distributiveFileName}' to git. Error is ${JSON.stringify(
                          error,
                        )}.`,
                      );
                      core.setFailed(
                        `Can't add distributive file '${distributiveFileName}' to git. Error is ${JSON.stringify(
                          error,
                        )}.`,
                      );
                    });
                }
              }
            });
          }
        },
      );
    }
  });
}

run();
