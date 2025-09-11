#!/bin/bash
set -e

echo "Starting GraphQL documentation build process..."


# Remove existing combined schema if it exists
rm -rf ./gdoc
rm -f ./dist/schema.graphql

# Create necessary directories
mkdir -p gdoc/schema
mkdir -p dist


# Initialize the combined schema file
echo "# Combined GraphQL Schema" > ./dist/schema.graphql

# Find and combine all schema files, excluding the dist/schema.graphql
echo "Combining schema files..."
find . -name "schema.graphql" -type f ! -path "./dist/schema.graphql" ! -path "./gdoc/*" | while read -r file; do
    echo "Adding schema from: $file"
    echo "# Source: $file" >> ./dist/schema.graphql
    cat "$file" >> ./dist/schema.graphql
    echo "" >> ./dist/schema.graphql
done

# Check if we actually found and combined any schemas
if [ -s ./dist/schema.graphql ]; then
    echo "Checking for @2fd/graphdoc..."
    if [ ! -d "node_modules/@2fd/graphdoc" ]; then
        echo "Installing @2fd/graphdoc locally..."
        npm install --save-dev @2fd/graphdoc
    fi

    echo "Generating documentation..."
    npx graphdoc -s ./dist/schema.graphql -o ./gdoc/schema --force
    echo "Documentation successfully generated in ./gdoc/schema"
else
    echo "Error: No schema.graphql files found. Build process failed."
    mkdir -p ./gdoc/schema
    echo "<html><body><h1>GraphQL 문서 생성 실패</h1><p>schema.graphql 파일을 찾을 수 없습니다.</p></body></html>" > ./gdoc/schema/index.html
    exit 1
fi
