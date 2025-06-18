# Setting Up Google Drive API OAuth Credentials

To run the Google Docs to Markdown scripts, you first need to set up OAuth credentials:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Drive API:
   - In the left sidebar, go to "APIs & Services" > "Library"
   - Search for "Google Drive API" and select it
   - Click "Enable"

4. Configure OAuth consent screen:
   - Go to "APIs & Services" > "OAuth consent screen"
   - Select User Type (External for personal accounts, Internal for Google Workspace accounts)
   - Fill in required information (App name, User support email, Developer contact information)
   - Add scopes: `https://www.googleapis.com/auth/drive.readonly` or `https://www.googleapis.com/auth/drive`
   - Save and continue

5. Create OAuth credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Select "Desktop app" as application type
   - Name it "Google Docs to Markdown"
   - Click "Create"

6. Download the credentials:
   - A pop-up will show your client ID and client secret
   - Click "Download JSON"
   - Rename the downloaded file to `credentials.json` and place it in the same directory as the script

When you first run the script, it will open a browser window asking you to authorize access. After authorizing, a token file will be created for future use.

## Using the Script

Once your credentials are set up:

1. Run the script with your preferred mode:
   ```bash
   # For fully automated export:
   ./auto_gdrive_export.py --folder-id "YOUR_FOLDER_ID" 
   
   # For searching documents:
   ./auto_gdrive_export.py --search "Meeting Notes"
   
   # Using a configuration file:
   ./auto_gdrive_export.py --config gdrive_export_config.json
   ```

2. The script will create a directory structure matching your Google Drive, with all Google Docs converted to Markdown format. 