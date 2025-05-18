# Google Drive to Markdown Converter

This tool allows you to download Google Docs and convert them to Markdown format while maintaining folder structures and hierarchies.

## Features

- Search for Google Docs by name or search term
- Download entire folder structures recursively
- Convert Google Docs to Markdown format
- Maintain folder hierarchies in the output
- Create index files with links to documents
- Batch process documents from a list of IDs

## Installation

### Prerequisites

1. Python 3.6 or higher
2. Google Drive API credentials (OAuth 2.0)

### Required Python Packages

```bash
pip install --upgrade google-api-python-client google-auth-httplib2 google-auth-oauthlib html2text
```

### Setting Up Google Drive API Credentials

Before running the script, you need to set up OAuth credentials:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Drive API
4. Create OAuth 2.0 credentials
   - Set the application type to "Desktop app"
   - Download the credentials JSON file
   - Rename it to `credentials.json` and place it in the same directory as the script

## Usage

### Searching for Documents

Search for documents by name and convert them to Markdown:

```bash
python google_drive_to_md.py "Meeting Notes" --docs-only --output-dir markdown_output
```

### Processing a Specific Folder

Process a specific folder by its ID or URL:

```bash
# Using folder ID
python google_drive_to_md.py --folder-id "YOUR_FOLDER_ID" --output-dir markdown_output

# Using full Google Drive URL
python google_drive_to_md.py --folder-id "https://drive.google.com/drive/folders/YOUR_FOLDER_ID?usp=sharing" --output-dir markdown_output
```

### Using a Configuration File

Process folders using settings from a configuration file:

```bash
python google_drive_to_md.py --config gdrive_export_config.json
```

Example configuration file:
```json
{
  "root_folder_id": "YOUR_FOLDER_ID",
  "output_dir": "markdown_output",
  "max_depth": 5,
  "excluded_folder_ids": ["FOLDER_ID_TO_EXCLUDE"],
  "excluded_patterns": ["^Archive", "DO NOT EXPORT$"]
}
```

### Batch Processing Documents

Process a list of document IDs from a file:

```bash
python google_drive_to_md.py --batch doc_list.txt --output-dir markdown_output
```

Format of the batch file:
```
# Comments start with #
DOCUMENT_ID_1
DOCUMENT_ID_2,Custom Document Name  # Optional custom name after comma
```

### Additional Options

- `--max-depth N`: Limit folder recursion depth to N levels
- `--docs-only`: Search for documents only, not folders
- `--output-dir PATH`: Specify output directory
- `--credentials-file PATH`: Specify the path to your Google API credentials JSON file

## Output Structure

The script creates a directory structure that matches your Google Drive folder hierarchy:

```
markdown_output/
├── Folder_Name/
│   ├── README.md                    # Index file with links to contents
│   ├── Document_Name.md             # Converted document
│   └── Subfolder/                   # Subfolder
│       ├── README.md                # Subfolder index
│       └── Another_Document.md      # Document in subfolder
├── Search_Results_Your_Search_Term/ # If using search functionality
│   ├── README.md                    # Index of search results
│   └── Matching_Document.md         # Search result document
└── Batch_Documents/                 # If using batch processing
    └── Document_From_List.md        # Document from batch list
```

## Finding Folder and Document IDs

- **Folder ID**: Open the folder in your browser. The URL will be `https://drive.google.com/drive/folders/FOLDER_ID`
- **Document ID**: Open the document in your browser. The URL will be `https://docs.google.com/document/d/DOCUMENT_ID/edit`

## Troubleshooting

- If you see authentication errors, delete the `token.pickle` file and run the script again
- Make sure your `credentials.json` file is correctly set up
- For folder access issues, check that the folder is accessible to your Google account
- If you encounter rate limits, wait a few minutes and try again

## Notes

- The script uses the `drive.readonly` scope, so it won't modify your Google Drive content
- The first run will open a browser window for authorization
- Authorization information is stored in `token.pickle` for future runs 