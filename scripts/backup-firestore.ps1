$ErrorActionPreference = "Stop"

if (-not $env:FIRESTORE_PROJECT_ID) {
    throw "FIRESTORE_PROJECT_ID is required."
}
if (-not $env:FIRESTORE_BACKUP_BUCKET) {
    throw "FIRESTORE_BACKUP_BUCKET is required."
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$destination = "$($env:FIRESTORE_BACKUP_BUCKET)/$timestamp"

gcloud firestore export $destination `
    --project=$env:FIRESTORE_PROJECT_ID

Write-Host "Firestore export completed: $destination"
