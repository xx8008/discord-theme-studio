use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};
use tauri::AppHandle;
use tauri_plugin_fs::FsExt;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DetectedThemeDir {
    pub id: String,
    pub label: String,
    pub path: String,
    pub exists: bool,
    pub writable: bool,
    pub theme_count: usize,
}

struct ClientCandidate {
    id: &'static str,
    label: &'static str,
    path: PathBuf,
}

fn client_candidates() -> Vec<ClientCandidate> {
    #[cfg(target_os = "windows")]
    {
        let base = std::env::var_os("APPDATA").map(PathBuf::from);
        let join = |rel: &str| {
            base.as_ref()
                .map(|b| b.join(rel))
                .unwrap_or_else(|| PathBuf::from(rel))
        };
        vec![
            ClientCandidate {
                id: "equicord",
                label: "Equicord",
                path: join(r"Equicord\themes"),
            },
            ClientCandidate {
                id: "equibop",
                label: "Equibop",
                path: join(r"Equibop\themes"),
            },
            ClientCandidate {
                id: "vesktop",
                label: "Vesktop",
                path: join(r"vesktop\themes"),
            },
            ClientCandidate {
                id: "vencord",
                label: "Vencord",
                path: join(r"Vencord\themes"),
            },
            ClientCandidate {
                id: "betterdiscord",
                label: "BetterDiscord",
                path: join(r"BetterDiscord\themes"),
            },
        ]
    }

    #[cfg(target_os = "linux")]
    {
        let home = std::env::var_os("HOME").map(PathBuf::from);
        let config_base = std::env::var_os("XDG_CONFIG_HOME")
            .filter(|v| !v.is_empty())
            .map(PathBuf::from)
            .or_else(|| home.as_ref().map(|h| h.join(".config")));

        let join_cfg = |rel: &str| {
            config_base
                .as_ref()
                .map(|b| b.join(rel))
                .unwrap_or_else(|| PathBuf::from(rel))
        };

        let mut list = vec![
            ClientCandidate {
                id: "equicord",
                label: "Equicord",
                path: join_cfg("Equicord/themes"),
            },
            ClientCandidate {
                id: "equibop",
                label: "Equibop",
                path: join_cfg("equibop/themes"),
            },
            ClientCandidate {
                id: "vesktop",
                label: "Vesktop",
                path: join_cfg("vesktop/themes"),
            },
            ClientCandidate {
                id: "vencord",
                label: "Vencord",
                path: join_cfg("Vencord/themes"),
            },
            ClientCandidate {
                id: "betterdiscord",
                label: "BetterDiscord",
                path: join_cfg("BetterDiscord/themes"),
            },
        ];

        // Include Flatpak config locations on Linux if HOME is available
        if let Some(h) = home {
            list.push(ClientCandidate {
                id: "vesktop-flatpak",
                label: "Vesktop (Flatpak)",
                path: h.join(".var/app/dev.vencord.Vesktop/config/vesktop/themes"),
            });
            list.push(ClientCandidate {
                id: "equibop-flatpak",
                label: "Equibop (Flatpak)",
                path: h.join(".var/app/org.equibop.Equibop/config/equibop/themes"),
            });
            list.push(ClientCandidate {
                id: "equibop-alt",
                label: "Equibop (Config)",
                path: join_cfg("Equibop/themes"),
            });
        }

        // Hide duplicate Flatpak / alternate entries unless they actually exist
        list.retain(|c| {
            let is_extra = matches!(
                c.id,
                "vesktop-flatpak" | "equibop-flatpak" | "equibop-alt"
            );
            !is_extra || c.path.is_dir()
        });

        list
    }

    #[cfg(not(any(target_os = "windows", target_os = "linux")))]
    {
        let home = std::env::var_os("HOME").map(PathBuf::from);
        let config_base = home
            .as_ref()
            .map(|h| h.join("Library/Application Support"));
        let join = |rel: &str| {
            config_base
                .as_ref()
                .map(|b| b.join(rel))
                .unwrap_or_else(|| PathBuf::from(rel))
        };
        vec![
            ClientCandidate {
                id: "equicord",
                label: "Equicord",
                path: join("Equicord/themes"),
            },
            ClientCandidate {
                id: "equibop",
                label: "Equibop",
                path: join("Equibop/themes"),
            },
            ClientCandidate {
                id: "vesktop",
                label: "Vesktop",
                path: join("vesktop/themes"),
            },
            ClientCandidate {
                id: "vencord",
                label: "Vencord",
                path: join("Vencord/themes"),
            },
            ClientCandidate {
                id: "betterdiscord",
                label: "BetterDiscord",
                path: join("BetterDiscord/themes"),
            },
        ]
    }
}

fn is_css_file(path: &Path) -> bool {
    path.extension()
        .and_then(|ext| ext.to_str())
        .map(|ext| ext.eq_ignore_ascii_case("css"))
        .unwrap_or(false)
}

fn count_theme_files(dir: &Path) -> usize {
    let Ok(entries) = fs::read_dir(dir) else {
        return 0;
    };
    entries
        .filter_map(Result::ok)
        .filter(|entry| {
            let p = entry.path();
            p.is_file()
                && p.file_name()
                    .and_then(|n| n.to_str())
                    .map(|n| n.to_ascii_lowercase().ends_with(".theme.css"))
                    .unwrap_or(false)
        })
        .count()
}

fn check_dir_writable(dir: &Path) -> bool {
    if !dir.is_dir() {
        return false;
    }
    let probe = dir.join(".dts_write_probe.tmp");
    match fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&probe)
    {
        Ok(_) => {
            let _ = fs::remove_file(&probe);
            true
        }
        Err(_) => fs::metadata(dir)
            .map(|m| !m.permissions().readonly())
            .unwrap_or(false),
    }
}

#[tauri::command]
pub fn detect_theme_dirs(app: AppHandle) -> Vec<DetectedThemeDir> {
    let scope = app.fs_scope();

    client_candidates()
        .into_iter()
        .map(|client| {
            let exists = client.path.is_dir();
            let writable = if exists {
                check_dir_writable(&client.path)
            } else {
                false
            };
            let theme_count = if exists {
                count_theme_files(&client.path)
            } else {
                0
            };

            if exists {
                let _ = scope.allow_directory(&client.path, false);
            }

            DetectedThemeDir {
                id: client.id.to_string(),
                label: client.label.to_string(),
                path: client.path.to_string_lossy().into_owned(),
                exists,
                writable,
                theme_count,
            }
        })
        .collect()
}

#[tauri::command]
pub fn allow_theme_path(app: AppHandle, path: String, recursive: bool) -> Result<String, String> {
    let trimmed = path.trim();
    if trimmed.is_empty() {
        return Err("Path cannot be empty.".to_string());
    }

    let raw = PathBuf::from(trimmed);
    let canonical = fs::canonicalize(&raw)
        .map_err(|e| format!("Failed to resolve path '{}': {}", trimmed, e))?;

    let scope = app.fs_scope();
    if canonical.is_dir() {
        scope
            .allow_directory(&canonical, recursive)
            .map_err(|e| format!("Failed to allow directory scope: {}", e))?;
    } else if canonical.is_file() {
        if !is_css_file(&canonical) {
            return Err("Only .css and .theme.css files can be added to the theme scope.".to_string());
        }
        scope
            .allow_file(&canonical)
            .map_err(|e| format!("Failed to allow file scope: {}", e))?;
    } else {
        return Err(format!("Path is neither a file nor directory: {}", trimmed));
    }

    Ok(strip_windows_verbatim_prefix(&canonical))
}

#[tauri::command]
pub fn read_theme_file(app: AppHandle, path: String) -> Result<String, String> {
    let canonical = validate_allowed_css_path(&app, &path, true)?;
    fs::read_to_string(&canonical).map_err(|e| format!("Failed to read '{}': {}", path, e))
}

#[tauri::command]
pub fn write_theme_atomic(app: AppHandle, path: String, content: String) -> Result<(), String> {
    let target = validate_allowed_css_path(&app, &path, false)?;
    let parent = target
        .parent()
        .ok_or_else(|| "Target file has no parent directory.".to_string())?;

    if !parent.is_dir() {
        return Err(format!(
            "Target directory does not exist: {}",
            parent.to_string_lossy()
        ));
    }

    let file_name = target
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or_else(|| "Target file has an invalid filename.".to_string())?;
    let tmp_path = parent.join(format!(".{}.dts.tmp", file_name));

    fs::write(&tmp_path, content.as_bytes())
        .map_err(|e| format!("Failed to write temporary file '{}': {}", tmp_path.display(), e))?;

    match fs::rename(&tmp_path, &target) {
        Ok(()) => Ok(()),
        Err(rename_err) => {
            let _ = fs::remove_file(&target);
            if fs::rename(&tmp_path, &target).is_ok() {
                return Ok(());
            }
            let write_res = fs::write(&target, content.as_bytes());
            let _ = fs::remove_file(&tmp_path);
            write_res.map_err(|e| {
                format!(
                    "Atomic rename failed ({}) and fallback write failed ({})",
                    rename_err, e
                )
            })
        }
    }
}

fn validate_allowed_css_path(
    app: &AppHandle,
    raw_path: &str,
    must_exist: bool,
) -> Result<PathBuf, String> {
    let trimmed = raw_path.trim();
    if trimmed.is_empty() {
        return Err("Path cannot be empty.".to_string());
    }

    let path = PathBuf::from(trimmed);
    if !is_css_file(&path) {
        return Err("Only .css and .theme.css files are permitted.".to_string());
    }

    let check_path = if must_exist || path.exists() {
        fs::canonicalize(&path).map_err(|e| format!("Failed to resolve '{}': {}", trimmed, e))?
    } else {
        let parent = path
            .parent()
            .ok_or_else(|| "Target file has no parent directory.".to_string())?;
        let canonical_parent = fs::canonicalize(parent)
            .map_err(|e| format!("Failed to resolve parent directory: {}", e))?;
        let name = path
            .file_name()
            .ok_or_else(|| "Target file has no filename.".to_string())?;
        canonical_parent.join(name)
    };

    if !app.fs_scope().is_allowed(&check_path) {
        return Err(format!(
            "Path is outside the allowed filesystem scope: {}",
            strip_windows_verbatim_prefix(&check_path)
        ));
    }

    Ok(check_path)
}

fn strip_windows_verbatim_prefix(path: &Path) -> String {
    let raw = path.to_string_lossy().into_owned();
    if let Some(stripped) = raw.strip_prefix(r"\\?\") {
        stripped.to_string()
    } else {
        raw
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn recognizes_css_extensions_case_insensitively() {
        assert!(is_css_file(Path::new("Neutron.theme.css")));
        assert!(is_css_file(Path::new("custom.CSS")));
        assert!(!is_css_file(Path::new("notes.txt")));
        assert!(!is_css_file(Path::new("script.js")));
    }

    #[test]
    fn strips_windows_verbatim_prefix() {
        let p = Path::new(r"\\?\C:\Users\demo\AppData\Roaming\Equicord\themes");
        assert_eq!(
            strip_windows_verbatim_prefix(p),
            r"C:\Users\demo\AppData\Roaming\Equicord\themes"
        );
    }

    #[test]
    fn known_clients_contains_all_five_targets() {
        let candidates = client_candidates();
        let ids: Vec<&str> = candidates.iter().map(|c| c.id).collect();
        assert!(ids.contains(&"equicord"));
        assert!(ids.contains(&"equibop"));
        assert!(ids.contains(&"vesktop"));
        assert!(ids.contains(&"vencord"));
        assert!(ids.contains(&"betterdiscord"));
    }
}
