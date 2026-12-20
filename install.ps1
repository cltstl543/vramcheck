$ErrorActionPreference = "Stop"
$InstallDir = if ($env:VRAMCHECK_HOME) { $env:VRAMCHECK_HOME } else { Join-Path $HOME ".vramcheck" }
if (Test-Path (Join-Path $InstallDir ".git")) {
  git -C $InstallDir pull --ff-only --quiet
} else {
  if (Test-Path $InstallDir) { Remove-Item -Recurse -Force $InstallDir }
  git clone --depth 1 --quiet https://github.com/cltstl543/vramcheck.git $InstallDir
}
node (Join-Path $InstallDir "bin\vramcheck.js")
