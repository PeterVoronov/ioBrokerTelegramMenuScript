import {add, commit} from 'isomorphic-git';
import {error as coreError, getInput, setFailed, setOutput, notice} from '@actions/core';
import {basename} from 'path';
import {access, readFile, constants as fsConstants} from 'fs';
import {glob} from 'glob';

const extensionParseRegExps = {
    id: /^*\s+extensionId\s*=\s*'(.+)'[,;]\s*$/,
    type: /^*\s+extensionType\s*=\s*'(.+)'[,;]\s*$/,
    name: /^*\s+Script Name:\s*(.*)\s*$/,
    version: /^*\s+Version:\s*(\d+\.\d+\.\d+)\s*$/,
    updated: /^*\sLast Updated:\s*(\d{4}-\d{2}-\d{2})\s*$/,
    mainScriptVersion: /^*\s+MainScriptVersion:\s*(\d+\.\d+\.\d+)\s*$/,
    downgradableTo: /^*\s+DowngradableTo:\s*(\d+\.\d+\.\d+)\s*$/,
    icon: /^*\s+extensionIcon\s*=\s*'(.+)'[,;]\s*$/,
    author: /^*\s+Author:\s*(.*)\s*$/,
    description: /^*\s+Short Description:\s*(.*)\s*$/,
  },
  extensionsScriptsPattern = 'extensions/*/*.js',
  distributiveFileName = 'distributive.json';

function gatherExtensionsInfo(extensionsFilesArray, extensionsInfo) {
  if (extensionsFilesArray.length > 0) {
    const extensionFile = extensionsFilesArray.shift();
    access(extensionFile, fsConstants.R_OK, (error) => {
      if (error) {
        return processExtensionFile(extensionsFilesArray, extensionsInfo);
      } else {
        readFile(extensionFile, (error, data) => {
          if (error) {
            return processExtensionFile(extensionsFilesArray, extensionsInfo);
          } else {
            try {
              const extensionInfo = {},
                attributesToParse = Object.keys(extensionParseRegExps);
              Object.keys(attributesToParse).forEach((regExpId) => {
                const regExp = extensionParseRegExps[regExpId];
                const regExpMatch = regExp.exec(data);
                if (regExpMatch && regExpMatch.length === 2 && regExpMatch[1]) {
                  extensionInfo[regExpId] = regExpMatch[1];
                }
              });
              if (attributesToParse.length === Object.keys(extensionParseRegExps).length) {
                extensionInfo['external'] = false;
                extensionInfo['path'] = extensionInfo['id'];
                extensionInfo['script'] = basename(extensionFile);
                extensionsInfo.push(extensionInfo);
                return processExtensionFile(extensionsFilesArray, extensionsInfo);
              } else {
                return processExtensionFile(extensionsFilesArray, extensionsInfo);
              }
            } catch (error) {
              return processExtensionFile(extensionsFilesArray, extensionsInfo);
            }
          }
        });
      }
    });
  } else {
    return extensionsInfo;
  }
}

// most @actions toolkit packages have async methods
async function run() {
  const dir = process.cwd();
  try {
    let gitUserName = getInput('git_user_name');
    if (!gitUserName) gitUserName = 'github-actions';
    let gitUserMail = getInput('git_user_mail');
    if (!gitUserMail) gitUserMail = 'github-actions@github.com';
    let isDryRun = getInput('dry_run');
    if (!isDryRun || isDryRun !== 'true') {
      isDryRun = false;
    } else {
      isDryRun = true;
    }
    glob(extensionsScriptsPattern, (error, extensionsFilesArray) => {
      if (error) {
        if (isDryRun) {
          notice(
            `Can't find extensions files by pattern '${extensionsScriptsPattern}'. Error is ${JSON.stringify(error)}.`,
          );
          setOutput('is_dry_run_successful', 'false');
        } else {
          coreError(
            `Can't find extensions files by pattern '${extensionsScriptsPattern}'. Error is ${JSON.stringify(error)}.`,
          );
          setFailed(
            `Can't find extensions files by pattern '${extensionsScriptsPattern}'. Error is ${JSON.stringify(error)}.`,
          );
        }
      } else if (Array.isArray(extensionsFilesArray)) {
        const extensionsInfo = gatherExtensionsInfo(extensionsFilesArray, []);
        access(distributiveFileName, fsConstants.W_OK, (error) => {
          if (error) {
            if (isDryRun) {
              notice(`Can't find (or open for writing) distributive file '${distributiveFileName}'.`);
              setOutput('is_dry_run_successful', 'false');
            } else {
              coreError(`Can't find (or open for writing) distributive file '${distributiveFileName}'.`);
              setFailed(`Can't find (or open for writing) distributive file '${distributiveFileName}'.`);
            }
          } else {
            readFile(distributiveFileName, (error, data) => {
              if (error) {
                if (isDryRun) {
                  notice(`Can't read distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`);
                  setOutput('is_dry_run_successful', 'false');
                } else {
                  coreError(
                    `Can't read distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                  );
                  setFailed(
                    `Can't read distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                  );
                }
              } else {
                try {
                  const distributive = JSON.parse(data);
                  const distributiveExtensions = distributive['extensions'];
                  if (distributiveExtensions) {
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
                      distributive['extensions'] = extensionsInfo;
                      const distributiveString = JSON.stringify(distributive, null, 2);
                      writeFile(distributiveFileName, distributiveString, (error) => {
                        if (error) {
                          if (isDryRun) {
                            notice(`Distributive file '${distributiveFileName}' is successfully updated.`);
                            setOutput('is_dry_run_successful', 'false');
                          } else {
                            coreError(
                              `Can't write distributive file '${distributiveFileName}'. Error is ${JSON.stringify(
                                error,
                              )}.`,
                            );
                            setFailed(
                              `Can't write distributive file '${distributiveFileName}'. Error is ${JSON.stringify(
                                error,
                              )}.`,
                            );
                          }
                        } else {
                          notice(`Distributive file '${distributiveFileName}' is successfully updated.`);
                          if (isDryRun) {
                            notice(`Commit message is:\n${commitMessage}`);
                            setOutput('is_dry_run_successful', 'true');
                          } else {
                            const fs = require('fs');
                            add({fs, dir, filepath: distributiveFileName})
                              .then((result) => {
                                notice(`${distributiveFileName} is successfully added. Result is:\n${
                                  JSON.stringify(result)
                                }`);
                                commit({
                                    fs,
                                    dir,
                                    author: {name: gitUserName, email: gitUserMail},
                                    message: commitMessage
                                  })
                                  .then((result) => {
                                    notice(`Commit is successfully made. Result is:\n${JSON.stringify(result)}`);
                                    setOutput('is_commit_available', 'true');
                                  })
                                  .catch((error) => {
                                    coreError(`Can't make commit. Error is ${JSON.stringify(error)}.`);
                                    setFailed(`Can't make commit. Error is ${JSON.stringify(error)}.`);
                                  });
                              })
                              .catch((error) => {
                                coreError(
                                  `Can't add distributive file '${distributiveFileName}' to git. Error is ${
                                    JSON.stringify(error)
                                  }.`,
                                );
                                setFailed(
                                  `Can't add distributive file '${distributiveFileName}' to git. Error is ${
                                    JSON.stringify(error)
                                  }.`,
                                );
                              });
                          }
                        }
                      });
                    } else {
                      notice(
                        `No changes in extensions to be applied to the distributive file '${distributiveFileName}'.`,
                      );
                      setOutput('is_commit_available', 'false');
                      if (isDryRun) setOutput('is_dry_run_successful', 'true');
                    }
                  } else if (isDryRun) {
                    notice(`Can't find 'extensions' key in distributive file '${distributiveFileName}'.`);
                    setOutput('is_dry_run_successful', 'false');
                  } else {
                    coreError(`Can't find 'extensions' key in distributive file '${distributiveFileName}'.`);
                    setFailed(`Can't find 'extensions' key in distributive file '${distributiveFileName}'.`);
                  }
                } catch (error) {
                  if (isDryRun) {
                    notice(
                      `Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                    );
                    setOutput('is_dry_run_successful', 'false');
                  } else {
                    coreError(
                      `Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                    );
                    setFailed(
                      `Can't parse distributive file '${distributiveFileName}'. Error is ${JSON.stringify(error)}.`,
                    );
                  }
                }
              }
            });
          }
        });
      } else if (isDryRun) {
        notice(`Can't find extensions files by pattern '${extensionsScriptsPattern}'.`);
        setOutput('is_dry_run_successful', 'false');
      } else {
        coreError(`Can't find extensions files by pattern '${extensionsScriptsPattern}'.`);
        setFailed(`Can't find extensions files by pattern '${extensionsScriptsPattern}'.`);
      }
    });
  } catch (error) {
    coreError(error.message);
    setFailed(error.message);
  }
}

run();
