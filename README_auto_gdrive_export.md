# Automated Google Drive to Markdown Exporter

This script provides a fully automated way to export Google Drive documents to Markdown format. It can process entire folder structures and maintain the hierarchy, with minimal user interaction required.

## Features

- **Fully automated export** with configuration file support
- **Recursive folder processing** with configurable depth limit
- **Search capability** to find and export documents by name
- **Folder exclusion** by ID or name pattern
- **Pagination handling** for large folders
- **Automatic retry** for download failures
- **Index generation** with automatic linking between documents
- **Progress tracking** with document counts and status updates

## Setup

1. **Install required Python packages**

```bash
pip install --upgrade google-api-python-client google-auth-httplib2 google-auth-oauthlib html2text
```

2. **Set up OAuth credentials**

   - Go to the [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project (or select an existing one)
   - Navigate to "APIs & Services" > "Dashboard" and click "ENABLE APIS AND SERVICES"
   - Search for and enable the "Google Drive API"
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Select "Desktop app" as the application type and name it
   - Download the credentials JSON file
   - Rename it to `credentials.json` and place it in the same directory as the script

## Usage

### Process a Folder by ID

Export an entire folder structure:

```bash
./auto_gdrive_export.py --folder-id "1aBcDeFgHiJkLmNoPqRsTuVwXyZ"
```

### Search for Documents

Find and export documents matching a search term:

```bash
./auto_gdrive_export.py --search "Meeting Notes"
```

### Use a Configuration File

For more complex export jobs, use a configuration file:

```bash
./auto_gdrive_export.py --config gdrive_export_config.json
```

### Custom Output Directory

Specify where to save the exported files:

```bash
./auto_gdrive_export.py --folder-id "1aBcDeFgHiJkLmNoPqRsTuVwXyZ" --output-dir "./my_docs"
```

### Limit Folder Depth

Control how deep the script will go into subfolder structures:

```bash
./auto_gdrive_export.py --folder-id "1aBcDeFgHiJkLmNoPqRsTuVwXyZ" --max-depth 3
```

## Configuration File

Create a JSON file with configuration options. Example:

```json
{
  "root_folder_id": "REPLACE_WITH_YOUR_FOLDER_ID",
  "output_dir": "markdown_output",
  "max_depth": 5,
  "excluded_folder_ids": [
    "FOLDER_ID_TO_EXCLUDE_1",
    "FOLDER_ID_TO_EXCLUDE_2"
  ],
  "excluded_patterns": [
    "^Archive",
    "^Draft",
    "DO NOT EXPORT$"
  ],
  "top_folders": [
    {
      "id": "FOLDER_ID_1",
      "name": "Project Documentation"
    },
    {
      "id": "FOLDER_ID_2",
      "name": "Meeting Notes"
    }
  ]
}
```

### Configuration Options

- `root_folder_id`: ID of the root folder to start export from
- `output_dir`: Directory where exported files will be saved
- `max_depth`: Maximum levels of subfolder depth to process
- `excluded_folder_ids`: List of folder IDs to skip
- `excluded_patterns`: List of regex patterns to match folder/file names to exclude
- `top_folders`: List of specific folders to process (alternative to root_folder_id)

## Finding Folder IDs

To find a folder ID in Google Drive:
1. Open the folder in your browser
2. The URL will be `https://drive.google.com/drive/folders/FOLDER_ID`
3. Copy the FOLDER_ID part of the URL

## Output Structure

The script creates a directory structure that mirrors your Google Drive folders:

```
markdown_output/
├── Project_Documentation/
│   ├── README.md                     # Index file with links to contents
│   ├── Project_Overview.md           # Converted document
│   └── Technical_Specs/              # Subfolder
│       ├── README.md                 # Subfolder index
│       └── Architecture.md           # Document in subfolder
├── Meeting_Notes/
│   ├── README.md                     # Index file with links to contents
│   └── April_2023.md                 # Converted document
└── Search_Results_Project_Planning/  # If using search functionality
    ├── README.md                     # Index of search results
    └── Project_Plan_2023.md          # Search result document
```

## Notes

- Uses the `drive.readonly` scope, so it won't modify your Google Drive content
- Handles pagination for folders with more than 1000 items
- Attempts to retry document downloads up to 3 times if errors occur
- Creates index files with internal links to navigate the exported content 