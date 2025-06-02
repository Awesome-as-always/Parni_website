#!/usr/bin/env python3

import os
import io
import pickle
import sys
import argparse
import time
import json
import re
from googleapiclient.discovery import build
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.http import MediaIoBaseDownload
import html2text

# If modifying these scopes, delete the token.pickle file.
SCOPES = ['https://www.googleapis.com/auth/drive.readonly']

def authenticate(credentials_file='credentials.json'):
    """Authenticate with Google Drive API."""
    creds = None
    
    # The file token.pickle stores the user's access and refresh tokens
    if os.path.exists('token.pickle'):
        with open('token.pickle', 'rb') as token:
            creds = pickle.load(token)
    
    # If there are no (valid) credentials available, let the user log in.
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(
                credentials_file, SCOPES)
            creds = flow.run_local_server(port=0)
        
        # Save the credentials for the next run
        with open('token.pickle', 'wb') as token:
            pickle.dump(creds, token)
    
    return creds

def search_folder_or_document(service, query, folder_id=None, page_token=None, all_files=None):
    """Search for folders or documents with optional parent folder, handling pagination."""
    if all_files is None:
        all_files = []
        
    if folder_id:
        if query:
            query = f"({query}) and '{folder_id}' in parents"
        else:
            query = f"'{folder_id}' in parents"
    
    try:
        results = service.files().list(
            q=query,
            fields="nextPageToken, files(id, name, mimeType, parents)",
            pageSize=1000,
            pageToken=page_token
        ).execute()
        
        all_files.extend(results.get('files', []))
        
        # If there are more pages, recursively get them
        next_page_token = results.get('nextPageToken')
        if next_page_token:
            return search_folder_or_document(service, query, folder_id, next_page_token, all_files)
        
        return all_files
    except Exception as e:
        print(f"Error searching for files: {str(e)}")
        return all_files

def download_doc_as_html(service, doc_id):
    """Download a Google Doc as HTML."""
    request = service.files().export_media(fileId=doc_id, mimeType='text/html')
    fh = io.BytesIO()
    downloader = MediaIoBaseDownload(fh, request)
    done = False
    
    retries = 3
    while not done and retries > 0:
        try:
            status, done = downloader.next_chunk()
            print(f"Download {int(status.progress() * 100)}%", end="\r")
        except Exception as e:
            print(f"Error downloading document (retries left: {retries}): {str(e)}")
            retries -= 1
            if retries > 0:
                time.sleep(2)  # Wait before retrying
            else:
                raise
    
    print(" " * 50, end="\r")  # Clear progress line
    return fh.getvalue().decode('utf-8')

def convert_html_to_markdown(html_content):
    """Convert HTML to Markdown."""
    converter = html2text.HTML2Text()
    converter.ignore_links = False
    converter.ignore_images = False
    converter.ignore_tables = False
    converter.body_width = 0  # No wrap
    
    return converter.handle(html_content)

def save_markdown(markdown_content, filename):
    """Save Markdown content to a file."""
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    with open(filename, 'w', encoding='utf-8') as f:
        f.write(markdown_content)

def sanitize_filename(name):
    """Create a safe filename from a document name."""
    return "".join([c if c.isalnum() or c in [' ', '.', '-', '_'] else '_' for c in name])

def build_folder_tree(service, processed_items=None, export_config=None):
    """Build a tree of folders and their contents."""
    if processed_items is None:
        processed_items = set()
    
    if export_config is None:
        export_config = {}
    
    root_folder_id = export_config.get('root_folder_id')
    excluded_folder_ids = set(export_config.get('excluded_folder_ids', []))
    excluded_patterns = [re.compile(pattern) for pattern in export_config.get('excluded_patterns', [])]
    max_depth = export_config.get('max_depth')
    
    folder_tree = {}
    
    def should_exclude(item):
        """Check if an item should be excluded based on configuration."""
        item_id = item.get('id')
        item_name = item.get('name', '')
        
        if item_id in excluded_folder_ids:
            return True
        
        for pattern in excluded_patterns:
            if pattern.search(item_name):
                return True
        
        return False
    
    def process_folder(folder_id, folder_name, current_path=None, depth=0):
        """Process a folder and its contents recursively."""
        if max_depth is not None and depth > max_depth:
            return None
        
        if folder_id in processed_items:
            return None
        
        processed_items.add(folder_id)
        
        if current_path is None:
            current_path = [folder_name]
        else:
            current_path = current_path + [folder_name]
        
        folder_data = {
            'id': folder_id,
            'name': folder_name,
            'path': current_path,
            'documents': [],
            'subfolders': {}
        }
        
        # Get all items in the folder
        query = "trashed = false"
        items = search_folder_or_document(service, query, folder_id)
        
        # Process each item
        for item in items:
            item_id = item.get('id')
            item_type = item.get('mimeType')
            item_name = item.get('name')
            
            if should_exclude(item):
                continue
            
            if item_id in processed_items:
                continue
            
            if item_type == 'application/vnd.google-apps.folder':
                subfolder = process_folder(item_id, item_name, current_path, depth + 1)
                if subfolder:
                    folder_data['subfolders'][item_name] = subfolder
            
            elif item_type == 'application/vnd.google-apps.document':
                processed_items.add(item_id)
                folder_data['documents'].append({
                    'id': item_id,
                    'name': item_name
                })
        
        return folder_data
    
    # Start with root folder if specified, otherwise get top-level folders
    if root_folder_id:
        try:
            folder_metadata = service.files().get(fileId=root_folder_id, fields="name").execute()
            folder_name = folder_metadata.get('name', 'Root Folder')
            root_tree = process_folder(root_folder_id, folder_name)
            if root_tree:
                folder_tree[folder_name] = root_tree
        except Exception as e:
            print(f"Error processing root folder: {str(e)}")
    else:
        # Get all top-level folders (or use configured list)
        top_folders = export_config.get('top_folders', [])
        
        if not top_folders:
            print("Finding top-level folders...")
            top_folder_query = "mimeType='application/vnd.google-apps.folder' and 'root' in parents and trashed=false"
            top_folders = search_folder_or_document(service, top_folder_query)
        
        for folder in top_folders:
            if isinstance(folder, dict):
                folder_id = folder.get('id')
                folder_name = folder.get('name')
            else:
                folder_id = folder
                try:
                    folder_metadata = service.files().get(fileId=folder_id, fields="name").execute()
                    folder_name = folder_metadata.get('name', f"Folder-{folder_id}")
                except Exception as e:
                    print(f"Error getting folder name: {str(e)}")
                    folder_name = f"Folder-{folder_id}"
            
            if should_exclude({'id': folder_id, 'name': folder_name}):
                continue
            
            folder_data = process_folder(folder_id, folder_name)
            if folder_data:
                folder_tree[folder_name] = folder_data
    
    return folder_tree

def export_folder_tree(service, folder_tree, output_dir, processed_files=None):
    """Export a folder tree to Markdown files."""
    if processed_files is None:
        processed_files = set()
    
    # Create the output directory
    os.makedirs(output_dir, exist_ok=True)
    
    total_docs = 0
    processed_docs = 0
    
    # Count total documents
    def count_docs(tree):
        doc_count = len(tree.get('documents', []))
        for subfolder in tree.get('subfolders', {}).values():
            doc_count += count_docs(subfolder)
        return doc_count
    
    for folder_name, folder_data in folder_tree.items():
        total_docs += count_docs(folder_data)
    
    print(f"Found {total_docs} documents to process")
    
    # Process the tree
    def process_tree_node(node, current_path):
        nonlocal processed_docs
        
        folder_name = node['name']
        folder_path = os.path.join(current_path, sanitize_filename(folder_name))
        os.makedirs(folder_path, exist_ok=True)
        
        # For creating an index file
        index_content = f"# {folder_name}\n\n"
        index_content += "## Contents\n\n"
        
        # Track document names to handle duplicates
        used_filenames = {}
        
        # Process documents
        documents = node.get('documents', [])
        if documents:
            index_content += "### Documents\n\n"
            for doc in documents:
                doc_id = doc['id']
                doc_name = doc['name']
                
                if doc_id in processed_files:
                    continue
                
                processed_files.add(doc_id)
                print(f"Converting document ({processed_docs + 1}/{total_docs}): {doc_name}")
                
                try:
                    # Download as HTML
                    html_content = download_doc_as_html(service, doc_id)
                    
                    # Convert to Markdown
                    markdown_content = convert_html_to_markdown(html_content)
                    
                    # Create safe filename
                    safe_filename = sanitize_filename(doc_name)
                    if not safe_filename.lower().endswith('.md'):
                        safe_filename += '.md'
                    
                    # Handle duplicate filenames by adding document ID
                    base_filename = safe_filename
                    if safe_filename in used_filenames:
                        # If filename already exists, add doc_id to make it unique
                        name_part = base_filename[:-3] if base_filename.lower().endswith('.md') else base_filename
                        safe_filename = f"{name_part}_{doc_id}.md"
                        
                    used_filenames[base_filename] = True
                    
                    doc_path = os.path.join(folder_path, safe_filename)
                    
                    # Save to file
                    save_markdown(markdown_content, doc_path)
                    
                    # Add to index
                    index_content += f"- [{doc_name}]({safe_filename})\n"
                    
                    processed_docs += 1
                    
                except Exception as e:
                    print(f"Error processing document {doc_name}: {str(e)}")
        
        # Process subfolders
        subfolders = node.get('subfolders', {})
        if subfolders:
            index_content += "\n### Folders\n\n"
            for subfolder_name, subfolder_data in subfolders.items():
                safe_subfolder = sanitize_filename(subfolder_name)
                index_content += f"- [{subfolder_name}]({safe_subfolder}/README.md)\n"
                
                process_tree_node(subfolder_data, folder_path)
        
        # Save index file
        index_path = os.path.join(folder_path, 'README.md')
        save_markdown(index_content, index_path)
    
    # Process each top-level folder
    for folder_name, folder_data in folder_tree.items():
        process_tree_node(folder_data, output_dir)
    
    print(f"Processed {processed_docs} documents successfully")

def search_documents(service, search_term, output_dir):
    """Search for documents matching a search term and export them."""
    query = f"mimeType='application/vnd.google-apps.document' and name contains '{search_term}' and trashed=false"
    documents = search_folder_or_document(service, query)
    
    if not documents:
        print(f"No documents found matching '{search_term}'")
        return
    
    print(f"Found {len(documents)} documents matching '{search_term}'")
    
    # Create output directory
    docs_dir = os.path.join(output_dir, f"Search_Results_{sanitize_filename(search_term)}")
    os.makedirs(docs_dir, exist_ok=True)
    
    # Create index file
    index_content = f"# Search Results: {search_term}\n\n"
    index_content += "## Documents\n\n"
    
    # Track document names to handle duplicates
    used_filenames = {}
    
    # Process each document
    processed_docs = 0
    for doc in documents:
        doc_id = doc['id']
        doc_name = doc['name']
        
        print(f"Converting document ({processed_docs + 1}/{len(documents)}): {doc_name}")
        
        try:
            # Download as HTML
            html_content = download_doc_as_html(service, doc_id)
            
            # Convert to Markdown
            markdown_content = convert_html_to_markdown(html_content)
            
            # Create safe filename
            safe_filename = sanitize_filename(doc_name)
            if not safe_filename.lower().endswith('.md'):
                safe_filename += '.md'
            
            # Handle duplicate filenames by adding document ID
            base_filename = safe_filename
            if safe_filename in used_filenames:
                # If filename already exists, add doc_id to make it unique
                name_part = base_filename[:-3] if base_filename.lower().endswith('.md') else base_filename
                safe_filename = f"{name_part}_{doc_id}.md"
                
            used_filenames[base_filename] = True
            
            doc_path = os.path.join(docs_dir, safe_filename)
            
            # Save to file
            save_markdown(markdown_content, doc_path)
            
            # Add to index
            index_content += f"- [{doc_name}]({safe_filename})\n"
            
            processed_docs += 1
            
        except Exception as e:
            print(f"Error processing document {doc_name}: {str(e)}")
    
    # Save index file
    index_path = os.path.join(docs_dir, 'README.md')
    save_markdown(index_content, index_path)
    
    print(f"Processed {processed_docs} documents successfully")

def load_config(config_file):
    """Load configuration from a JSON file."""
    try:
        with open(config_file, 'r') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading config file: {str(e)}")
        return {}

def process_folder_interactive(service, folder_id, folder_name, output_dir, processed_files=None, max_depth=None):
    """Process a folder and all its contents recursively."""
    if processed_files is None:
        processed_files = set()
    
    if max_depth is not None and max_depth <= 0:
        print(f"Reached maximum depth, skipping deeper folders")
        return
    
    # Create folder in the output directory
    folder_path = os.path.join(output_dir, sanitize_filename(folder_name))
    os.makedirs(folder_path, exist_ok=True)
    
    # Get all files in the folder
    query = "trashed = false"
    files = search_folder_or_document(service, query, folder_id)
    
    print(f"Processing folder: {folder_name} ({len(files)} items)")
    
    # For creating an index file of the folder contents
    index_content = f"# {folder_name}\n\n"
    index_content += "## Contents\n\n"
    
    folders = []
    documents = []
    
    # First pass to categorize files
    for item in files:
        if item['id'] in processed_files:
            continue
        
        processed_files.add(item['id'])
        
        if item['mimeType'] == 'application/vnd.google-apps.folder':
            folders.append(item)
        elif item['mimeType'] == 'application/vnd.google-apps.document':
            documents.append(item)
    
    # Track document names to handle duplicates
    used_filenames = {}
    
    # Process documents
    if documents:
        index_content += "### Documents\n\n"
        for doc in documents:
            print(f"Converting document: {doc['name']}")
            
            try:
                # Download as HTML
                html_content = download_doc_as_html(service, doc['id'])
                
                # Convert to Markdown
                markdown_content = convert_html_to_markdown(html_content)
                
                # Create safe filename
                safe_filename = sanitize_filename(doc['name'])
                if not safe_filename.lower().endswith('.md'):
                    safe_filename += '.md'
                
                # Handle duplicate filenames by adding document ID
                base_filename = safe_filename
                if safe_filename in used_filenames:
                    # If filename already exists, add doc_id to make it unique
                    name_part = base_filename[:-3] if base_filename.lower().endswith('.md') else base_filename
                    safe_filename = f"{name_part}_{doc['id']}.md"
                    
                used_filenames[base_filename] = True
                
                doc_path = os.path.join(folder_path, safe_filename)
                
                # Save to file
                save_markdown(markdown_content, doc_path)
                
                # Add to index
                index_content += f"- [{doc['name']}]({safe_filename})\n"
                
            except Exception as e:
                print(f"Error processing document {doc['name']}: {str(e)}")
    
    # Process subfolders recursively
    if folders:
        index_content += "\n### Folders\n\n"
        for folder in folders:
            subfolder_name = folder['name']
            safe_subfolder = sanitize_filename(subfolder_name)
            index_content += f"- [{subfolder_name}]({safe_subfolder}/README.md)\n"
            
            new_max_depth = None if max_depth is None else max_depth - 1
            process_folder_interactive(
                service, 
                folder['id'], 
                subfolder_name, 
                folder_path, 
                processed_files,
                new_max_depth
            )
    
    # Save index file
    index_path = os.path.join(folder_path, 'README.md')
    save_markdown(index_content, index_path)

def extract_id_from_url(url):
    """Extract folder or document ID from Google Drive URL."""
    # Folder URL patterns:
    # https://drive.google.com/drive/folders/FOLDER_ID
    # https://drive.google.com/drive/folders/FOLDER_ID?usp=sharing
    # https://drive.google.com/drive/folders/FOLDER_ID?resourcekey=XXX&usp=sharing
    
    # Document URL patterns:
    # https://docs.google.com/document/d/DOCUMENT_ID/edit
    # https://docs.google.com/document/d/DOCUMENT_ID/edit?usp=sharing
    
    folder_pattern = r'drive/folders/([^/?&]+)'
    doc_pattern = r'document/d/([^/?&]+)'
    
    # Try to match folder pattern
    folder_match = re.search(folder_pattern, url)
    if folder_match:
        return folder_match.group(1)
    
    # Try to match document pattern
    doc_match = re.search(doc_pattern, url)
    if doc_match:
        return doc_match.group(1)
    
    # If no pattern matches, return the original string
    # (it might already be an ID)
    return url

def main():
    """Main function for Google Drive to Markdown conversion."""
    parser = argparse.ArgumentParser(description='Google Drive to Markdown Converter')
    
    # Operation mode arguments
    parser.add_argument('search_term', type=str, nargs='?', 
                        help='Search term to find folders or documents')
    parser.add_argument('--folder-id', '-f', type=str,
                        help='Specific folder ID or full Google Drive URL to process')
    parser.add_argument('--config', '-c', type=str, 
                        help='Configuration file (JSON)')
    parser.add_argument('--batch', '-b', type=str,
                        help='Batch file with document IDs (one per line)')
    
    # Common options
    parser.add_argument('--output-dir', '-o', type=str, default='markdown_output',
                        help='Output directory for markdown files')
    parser.add_argument('--max-depth', '-d', type=int, default=None,
                        help='Maximum depth for folder recursion')
    parser.add_argument('--docs-only', action='store_true',
                        help='Search for documents only, not folders')
    parser.add_argument('--credentials-file', type=str, default='credentials.json',
                        help='Path to the credentials.json file')
    
    args = parser.parse_args()
    
    # Set up configuration
    config = {}
    if args.config:
        config = load_config(args.config)
    
    # Override with command line arguments
    if args.folder_id:
        # Extract ID from URL if necessary
        folder_id = extract_id_from_url(args.folder_id)
        config['root_folder_id'] = folder_id
        print(f"Using folder ID: {folder_id}")
    
    if args.max_depth is not None:
        config['max_depth'] = args.max_depth
    
    output_dir = args.output_dir or config.get('output_dir', 'markdown_output')
    
    # Authenticate
    try:
        print("Authenticating with Google Drive API...")
        creds = authenticate(args.credentials_file)
        service = build('drive', 'v3', credentials=creds)
        print("Authentication successful!")
    except Exception as e:
        print(f"Authentication failed: {str(e)}")
        print(f"\nMake sure you have a valid credentials file at: {args.credentials_file}")
        print("Visit https://console.cloud.google.com/ to set up OAuth credentials for Google Drive API.")
        return 1
    
    # Create output directory
    os.makedirs(output_dir, exist_ok=True)
    
    processed_files = set()
    
    # Batch processing mode
    if args.batch:
        try:
            doc_ids = []
            doc_names = {}
            
            with open(args.batch, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#'):
                        # Check if the line has a name specified
                        if ',' in line:
                            doc_id, doc_name = line.split(',', 1)
                            doc_ids.append(doc_id.strip())
                            doc_names[doc_id.strip()] = doc_name.strip()
                        else:
                            doc_ids.append(line)
            
            if not doc_ids:
                print(f"No document IDs found in {args.batch}")
                return 1
                
            print(f"Found {len(doc_ids)} document IDs in batch file")
            docs_folder_path = os.path.join(output_dir, "Batch_Documents")
            os.makedirs(docs_folder_path, exist_ok=True)
            
            # Track document names to handle duplicates
            used_filenames = {}
            
            for i, doc_id in enumerate(doc_ids):
                try:
                    # Get document metadata if we don't have a name
                    if doc_id not in doc_names:
                        metadata = service.files().get(fileId=doc_id).execute()
                        doc_names[doc_id] = metadata['name']
                    
                    doc_name = doc_names[doc_id]
                    print(f"Converting document {i+1}/{len(doc_ids)}: {doc_name}")
                    
                    # Download as HTML
                    html_content = download_doc_as_html(service, doc_id)
                    
                    # Convert to Markdown
                    markdown_content = convert_html_to_markdown(html_content)
                    
                    # Create safe filename
                    safe_filename = sanitize_filename(doc_name)
                    if not safe_filename.lower().endswith('.md'):
                        safe_filename += '.md'
                    
                    # Handle duplicate filenames by adding document ID
                    base_filename = safe_filename
                    if safe_filename in used_filenames:
                        # If filename already exists, add doc_id to make it unique
                        name_part = base_filename[:-3] if base_filename.lower().endswith('.md') else base_filename
                        safe_filename = f"{name_part}_{doc_id}.md"
                        
                    used_filenames[base_filename] = True
                    
                    doc_path = os.path.join(docs_folder_path, safe_filename)
                    
                    # Save to file
                    save_markdown(markdown_content, doc_path)
                    print(f"Saved as: {doc_path}")
                    
                except Exception as e:
                    print(f"Error processing document {doc_id}: {str(e)}")
            
            return 0
        except Exception as e:
            print(f"Error processing batch file: {str(e)}")
            return 1
    
    # Search for documents mode
    if args.search_term and args.docs_only:
        search_documents(service, args.search_term, output_dir)
        return 0
    
    # If a search term is provided for folders
    if args.search_term and not args.docs_only:
        print(f"Searching for folders containing '{args.search_term}'...")
        folders = search_folder_or_document(
            service, 
            f"mimeType='application/vnd.google-apps.folder' and name contains '{args.search_term}' and trashed=false"
        )
        
        if folders:
            print(f"\nFound {len(folders)} folders:")
            for i, folder in enumerate(folders):
                print(f"{i+1}. {folder['name']} ({folder['id']})")
            
            folder_choice = input("\nEnter the number of the folder to process (or 'all'): ")
            
            if folder_choice.lower() == 'all':
                selected_folders = folders
            else:
                try:
                    idx = int(folder_choice) - 1
                    if 0 <= idx < len(folders):
                        selected_folders = [folders[idx]]
                    else:
                        print("Invalid selection.")
                        return 1
                except ValueError:
                    print("Invalid input.")
                    return 1
            
            for folder in selected_folders:
                process_folder_interactive(
                    service, 
                    folder['id'], 
                    folder['name'], 
                    output_dir, 
                    processed_files, 
                    max_depth=args.max_depth
                )
                print(f"Folder '{folder['name']}' processed successfully")
        else:
            print("No folders found matching that search term.")
        
        # Also search for documents
        print(f"Searching for documents containing '{args.search_term}'...")
        docs = search_folder_or_document(
            service,
            f"mimeType='application/vnd.google-apps.document' and name contains '{args.search_term}' and trashed=false"
        )
        
        if docs:
            print(f"\nFound {len(docs)} documents:")
            for i, doc in enumerate(docs):
                print(f"{i+1}. {doc['name']} ({doc['id']})")
            
            doc_choice = input("\nEnter the numbers of the documents to process (comma-separated or 'all'): ")
            
            if doc_choice.lower() == 'all':
                selected_docs = docs
            else:
                try:
                    indices = [int(idx.strip()) - 1 for idx in doc_choice.split(',')]
                    selected_docs = [docs[idx] for idx in indices if 0 <= idx < len(docs)]
                except (ValueError, IndexError):
                    print("Invalid selection.")
                    return 1
            
            docs_folder_path = os.path.join(output_dir, "Individual_Documents")
            os.makedirs(docs_folder_path, exist_ok=True)
            
            for doc in selected_docs:
                if doc['id'] in processed_files:
                    continue
                
                processed_files.add(doc['id'])
                print(f"Converting document: {doc['name']}")
                
                try:
                    # Download as HTML
                    html_content = download_doc_as_html(service, doc['id'])
                    
                    # Convert to Markdown
                    markdown_content = convert_html_to_markdown(html_content)
                    
                    # Create safe filename
                    safe_filename = sanitize_filename(doc['name'])
                    if not safe_filename.lower().endswith('.md'):
                        safe_filename += '.md'
                    
                    markdown_filename = os.path.join(docs_folder_path, safe_filename)
                    
                    # Save to file
                    save_markdown(markdown_content, markdown_filename)
                    print(f"Saved as: {markdown_filename}")
                    
                except Exception as e:
                    print(f"Error processing document {doc['name']}: {str(e)}")
        else:
            print("No documents found matching that search term.")
            
        return 0
    
    # Use folder_id or config
    if config.get('root_folder_id') or config.get('top_folders'):
        print("Building folder tree...")
        folder_tree = build_folder_tree(service, export_config=config)
        
        if not folder_tree:
            print("No folders found or all were excluded.")
            return 1
        
        print("Exporting folder tree to Markdown...")
        export_folder_tree(service, folder_tree, output_dir)
        
        print("Export completed successfully!")
        return 0
    
    # If no mode specified, print help
    parser.print_help()
    return 1

if __name__ == '__main__':
    sys.exit(main())
