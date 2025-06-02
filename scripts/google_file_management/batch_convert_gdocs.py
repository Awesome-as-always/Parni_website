#!/usr/bin/env python3

import os
import sys
import argparse
from google_docs_to_markdown import authenticate, download_doc_as_html, convert_html_to_markdown, save_markdown
from googleapiclient.discovery import build

def main():
    """Batch convert Google Docs to Markdown."""
    
    parser = argparse.ArgumentParser(description='Batch convert Google Docs to Markdown')
    parser.add_argument('--input', '-i', type=str, help='Input file with document IDs (one per line)')
    parser.add_argument('--output-dir', '-o', type=str, default='markdown_output', 
                        help='Output directory for markdown files')
    parser.add_argument('--doc-id', '-d', type=str, action='append', 
                       help='Google Doc ID (can be specified multiple times)')
    args = parser.parse_args()
    
    # Ensure we have document IDs from somewhere
    doc_ids = []
    doc_names = {}
    
    if args.input:
        try:
            with open(args.input, 'r') as f:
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
        except FileNotFoundError:
            print(f"Error: Input file '{args.input}' not found.")
            return 1
    
    if args.doc_id:
        doc_ids.extend(args.doc_id)
    
    if not doc_ids:
        print("Error: No document IDs provided. Use --input or --doc-id.")
        return 1
    
    # Create output directory
    os.makedirs(args.output_dir, exist_ok=True)
    
    # Authenticate and build service
    creds = authenticate()
    service = build('drive', 'v3', credentials=creds)
    
    # Process each document
    for doc_id in doc_ids:
        try:
            # Get document metadata if we don't have a name
            if doc_id not in doc_names:
                metadata = service.files().get(fileId=doc_id).execute()
                doc_names[doc_id] = metadata['name']
            
            print(f"\nProcessing: {doc_names[doc_id]} ({doc_id})")
            
            # Download as HTML
            html_content = download_doc_as_html(service, doc_id)
            
            # Convert to Markdown
            markdown_content = convert_html_to_markdown(html_content)
            
            # Create safe filename
            safe_filename = "".join([c if c.isalnum() or c in [' ', '.', '-', '_'] else '_' for c in doc_names[doc_id]])
            markdown_filename = os.path.join(args.output_dir, f"{safe_filename}.md")
            
            # Save to file
            save_markdown(markdown_content, markdown_filename)
            print(f"Saved as: {markdown_filename}")
            
        except Exception as e:
            print(f"Error processing document {doc_id}: {str(e)}")
    
    return 0

if __name__ == '__main__':
    sys.exit(main()) 