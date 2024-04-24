const git = require('isomorphic-git');
const core = require('@actions/core');
const path = require('path');
const fs = require('fs');
const glob = require('glob');

const extensionParseRegExps = {
    id: /^\s*extensionId\s*=\s*'(.+)'[,;]\s*$/m,
    type: /^\s+extensionType\s*=\s*'(.+)'[,;]\s*$/m,
    name: /^\s*\*\s+Script Name:\s*(.*)\s*$/m,
    version: /^\s*\*\s+Version:\s*(\d+\.\d+\.\d+)\s*$/m,
    updated: /^\s*\*\s+Last Updated:\s*(\d{4}-\d{2}-\d{2})\s*$/m,
    mainScriptVersion: /^\s*\*\s+Main Script Version:\s*(\d+\.\d+\.\d+)\s*$/m,
    downgradableTo: /^\s*\*\s+Downgradable To:\s*(\d+\.\d+\.\d+)\s*$/m,
    icon: /^\s+extensionIcon\s*=\s*'(.+)'[,;]\s*$/m,
    author: /^\s*\*\s+Author:\s*(.*)\s*$/m,
    description: /^\s*\*\s+Description Short:\s*(.*)\s*$/m,
  },
  extensionsScriptsPattern = 'extensions/**/*.js',
  distributiveFileName = 'distributive.json',
  dir = process.cwd();

function gatherExtensionsInfo(extensionsFiles, extensionsInfo, callback) {
  if (extensionsFiles.length > 0) {
    const extensionFile = extensionsFiles.shift();
    fs.access(extensionFile, fs.constants.R_OK, (error) => {
      if (error) {
        return gatherExtensionsInfo(extensionsFiles, extensionsInfo, callback);
      } else {
        const extensionFileName = path.basename(extensionFile),
          extensionDirName = path.relative(path.resolve('extensions'), path.resolve(path.dirname(extensionFile)));
        if (!extensionDirName.includes(path.sep)) {
          fs.readFile(extensionFile, (error, data) => {
            if (error) {
              core.notice(`Can't read extension file ${extensionFile}.`);
            } else {
              const extensionInfo = {},
                attributesToParse = Object.keys(extensionParseRegExps);
              attributesToParse.forEach((regExpId) => {
                const regExp = extensionParseRegExps[regExpId];
                const regExpMatch = regExp.exec(data);
                if (regExpMatch && regExpMatch.length === 2 && regExpMatch[1]) {
                  extensionInfo[regExpId] = regExpMatch[1];
                }
              });
              if (attributesToParse.length === Object.keys(extensionInfo).length) {
                extensionInfo['external'] = false;
                extensionInfo['path'] = extensionDirName;
                extensionInfo['script'] = extensionFileName;
                extensionsInfo.push(extensionInfo);
              } else {
                core.notice(
                  `Can't add extensions - not all attributes is defined.`,
                );
              }
            }
            return gatherExtensionsInfo(extensionsFiles, extensionsInfo, callback);
          });
        } else {
          core.notice(`Wrong structure of extension file ${extensionFile}.`);
          return gatherExtensionsInfo(extensionsFiles, extensionsInfo, callback);
        }
      }
    });
  } else {
    callback(extensionsInfo);
  }
}

// most @actions toolkit packages have async methods
async function run() {
  try {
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
    glob.glob(extensionsScriptsPattern, (error, extensionsFilesArray) => {
      if (error) {
        if (isDryRun) {
          core.notice(
            `Can't find extensions files by pattern '${extensionsScriptsPattern}'. Error is ${JSON.stringify(error)}.`,
          );
          core.setOutput('is_dry_run_successful', 'false');
        } else {
          core.error(
            `Can't find extensions files by pattern '${extensionsScriptsPattern}'. Error is ${JSON.stringify(error)}.`,
          );
          core.setFailed(
            `Can't find extensions files by pattern '${extensionsScriptsPattern}'. Error is ${JSON.stringify(error)}.`,
          );
        }
      } else if (Array.isArray(extensionsFilesArray)) {
        gatherExtensionsInfo(extensionsFilesArray, [], (extensionsInfo) => {
          fs.access(distributiveFileName, fs.constants.W_OK, (error) => {
            if (error) {
              if (isDryRun) {
                core.notice(`Can't find (or open for writing) distributive file '${distributiveFileName}'.`);
                core.setOutput('is_dry_run_successful', 'false');
              } else {
                core.error(`Can't find (or open for writing) distributive file '${distributiveFileName}'.`);
                core.setFailed(`Can't find (or open for writing) distributive file '${distributiveFileName}'.`);
              }
            } else {
              fs.readFile(distributiveFileName, (error, data) => {
                if (error) {
                  if (isDryRun) {
                    core.notice(`Can't read distributive file '${distributiveFileName}'.` +
                      ` Error is ${JSON.stringify(error)}.`);
                    core.setOutput('is_dry_run_successful', 'false');
                  } else {
                    core.error(
                      `Can't read distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                    );
                    core.setFailed(
                      `Can't read distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                    );
                  }
                } else {
                  let distributive = {};
                  try {
                    distributive = JSON.parse(data);
                  } catch (error) {
                    if (isDryRun) {
                      core.notice(
                        `Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                      );
                      core.setOutput('is_dry_run_successful', 'false');
                    } else {
                      core.error(
                        `Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                      );
                      core.setFailed(
                        `Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                      );
                    }
                  }
                  const distributiveExtensions = distributive['extensions']?.['list'];
                  if (Array.isArray(distributiveExtensions)) {
                    let commitMessage = '`distributive.json` file is updated:\n';
                    const distributiveExtensionsIds = distributiveExtensions.map((extension) => extension['id']),
                      extensionsInfoIds = extensionsInfo.map((extension) => extension['id']);
                    const newExtensions = extensionsInfo.filter(
                        (extension) => !distributiveExtensionsIds.includes(extension['id']),
                      ),
                      updatedExtensions = extensionsInfo.filter((extension) =>
                        distributiveExtensionsIds.includes(extension['id']),
                      ),
                      removedExtensions = distributiveExtensions.filter(
                        (extension) => !extensionsInfoIds.includes(extension['id']),
                      );
                    if (newExtensions.length) {
                      commitMessage += ' - new extensions are added:\n';
                      newExtensions.forEach((extension) => {
                        commitMessage += `   - ${extension['name']}\n`;
                        commitMessage += `     - ${extension['id']}\n`;
                        commitMessage += `     - ${extension['version']}\n`;
                        commitMessage += `     - ${extension['description']}\n`;
                      });
                    }
                    if (removedExtensions.length) {
                      commitMessage += ' - some extensions are removed:\n';
                      removedExtensions.forEach((extension) => {
                        commitMessage += `   - ${extension['name']}\n`;
                        commitMessage += `     - ${extension['id']}\n`;
                        commitMessage += `     - ${extension['version']}\n`;
                        commitMessage += `     - ${extension['description']}\n`;
                      });
                    }
                    if (updatedExtensions.length) {
                      commitMessage += ' - some extensions are updated:\n';
                      updatedExtensions.forEach((extension) => {
                        commitMessage += `   - ${extension['name']} with id: ${extension['id']}\n`;
                        const distributiveExtension = distributiveExtensions.find(
                          (distributiveExtension) => distributiveExtension['id'] === extension['id'],
                        );
                        Object.keys(extension).forEach((key) => {
                          if (['name', 'id'].includes(key) === false) {
                            if (distributiveExtension[key] !== extension[key]) {
                              commitMessage += `     - ${key}: ${distributiveExtension[key]} -> ${extension[key]}\n`;
                            }
                          }
                        });
                      });
                    }
                    if (newExtensions.length || removedExtensions.length || updatedExtensions.length) {
                      distributive['extensions']['list'] = extensionsInfo;
                      const distributiveString = JSON.stringify(distributive, null, 2);
                      fs.writeFile(distributiveFileName, distributiveString, (error) => {
                        if (error) {
                          if (isDryRun) {
                            core.notice(`Can't write distributive file '${distributiveFileName}'.` +
                              ` Error is ${JSON.stringify(error)}.`);
                            core.setOutput('is_dry_run_successful', 'false');
                          } else {
                            core.error(`Can't write distributive file '${distributiveFileName}'.` +
                              ` Error is ${JSON.stringify(error)}.`);
                            core.setFailed(`Can't write distributive file '${distributiveFileName}'.` +
                              ` Error is ${JSON.stringify(error)}.`);
                          }
                        } else {
                          core.notice(`Distributive file '${distributiveFileName}' is successfully updated.`);
                          if (isDryRun) {
                            console.log(`Commit message is:\n${commitMessage}`);
                            core.setOutput('is_dry_run_successful', 'true');
                          } else {
                            git.add({fs, dir, filepath: distributiveFileName})
                              .then((result) => {
                                core.notice(`${distributiveFileName} is successfully added. Result is:\n${
                                  JSON.stringify(result)
                                }`);
                                git.commit({
                                    fs,
                                    dir,
                                    author: {name: gitUserName, email: gitUserMail},
                                    message: commitMessage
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
                                  `Can't add distributive file '${distributiveFileName}' to git. Error is ${
                                    JSON.stringify(error)
                                  }.`,
                                );
                                core.setFailed(
                                  `Can't add distributive file '${distributiveFileName}' to git. Error is ${
                                    JSON.stringify(error)
                                  }.`,
                                );
                              });
                          }
                        }
                      });
                    } else {
                      core.notice(
                        `No changes in extensions to be applied to the distributive file '${distributiveFileName}'.`,
                      );
                      core.setOutput('is_commit_available', 'false');
                      if (isDryRun) core.setOutput('is_dry_run_successful', 'true');
                    }
                  } else if (isDryRun) {
                    core.notice(`Can't find 'extensions:list' key in distributive file '${distributiveFileName}'.`);
                    core.setOutput('is_dry_run_successful', 'false');
                  } else {
                    core.error(`Can't find 'extensions' key in distributive file '${distributiveFileName}'.`);
                    core.setFailed(`Can't find 'extensions' key in distributive file '${distributiveFileName}'.`);
                  }
                }
              });
            }
          });
        });
      } else if (isDryRun) {
        core.notice(`Can't find extensions files by pattern '${extensionsScriptsPattern}'.`);
        core.setOutput('is_dry_run_successful', 'false');
      } else {
        core.error(`Can't find extensions files by pattern '${extensionsScriptsPattern}'.`);
        core.setFailed(`Can't find extensions files by pattern '${extensionsScriptsPattern}'.`);
      }
    });
  } catch (error) {
    core.error(error.message);
    core.setFailed(error.message);
  }
}

run();
