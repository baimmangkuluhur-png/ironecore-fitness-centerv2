param(
    [ValidateNotNullOrEmpty()]
    [string]$CommitMessage = "Update website"
)

$ErrorActionPreference = "Stop"
$repositoryRoot = $PSScriptRoot

if (-not (Test-Path -LiteralPath (Join-Path $repositoryRoot ".git"))) {
    throw "Folder skrip ini bukan root repository Git."
}

Push-Location $repositoryRoot
try {
    git remote get-url origin | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "Remote Git bernama 'origin' tidak ditemukan."
    }

    $branch = git branch --show-current
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($branch)) {
        throw "Tidak dapat menentukan branch aktif. Pastikan repository tidak dalam detached HEAD."
    }

    git add --all
    if ($LASTEXITCODE -ne 0) {
        throw "Gagal menambahkan perubahan ke staging."
    }

    git diff --cached --quiet
    $diffExitCode = $LASTEXITCODE
    if ($diffExitCode -eq 0) {
        Write-Output "Tidak ada perubahan file baru; memeriksa commit yang belum di-upload."
    } elseif ($diffExitCode -eq 1) {
        git commit -m $CommitMessage
        if ($LASTEXITCODE -ne 0) {
            throw "Commit gagal. Periksa konfigurasi Git dan pesan error di atas."
        }
    } else {
        throw "Gagal memeriksa perubahan yang sudah di-stage."
    }

    git push --set-upstream origin $branch
    if ($LASTEXITCODE -ne 0) {
        throw "Push gagal. Periksa koneksi, autentikasi GitHub, dan branch remote."
    }
}
finally {
    Pop-Location
}
