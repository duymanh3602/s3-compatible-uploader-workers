# S3-Compatible Uploader Worker

A Cloudflare Worker that provides an S3-compatible API for uploading files to MinIO or any S3-compatible storage service. This worker supports standard S3 operations including multipart uploads, making it ideal for use with R2 Uploader or any S3-compatible client.

## Features

- ✅ S3-compatible API endpoints (GET, PUT, PATCH, DELETE)
- ✅ Multipart upload support (MPU) for large files
- ✅ API key authentication
- ✅ CORS support
- ✅ Configurable private/public bucket access
- ✅ Built with Hono framework for high performance

## Prerequisites

- Node.js v16 or higher
- A Cloudflare account with Workers enabled
- An S3-compatible storage service (MinIO, AWS S3, Cloudflare R2, etc.)
- Wrangler CLI (installed automatically with dependencies)

## Installation

1. **Clone the repository**
   ```shell
   git clone https://github.com/duymanh3602/s3-compatible-uploader-workers.git s3-compatible-uploader
   cd s3-compatible-uploader
   ```

2. **Install dependencies**
   ```shell
   npm install
   ```

## Configuration

Edit the `wrangler.toml` file to configure your S3-compatible storage:

```toml
[vars]
MINIO_ENDPOINT = "your-s3-endpoint"      # e.g., "s3.amazonaws.com" or "minio.example.com"
MINIO_REGION = "us-east-1"               # Your S3 region
MINIO_ACCESS_KEY = "your-s3-access-key"  # Your S3 access key
MINIO_SECRET_KEY = "your-s3-secret-key"  # Your S3 secret key
MINIO_BUCKET = "your-bucket-name"        # Your bucket name

PRIVATE_BUCKET = "0"                     # Set to "1" to require auth for GET requests
AUTH_KEY_SECRET = "change-me"            # API key for authentication (will be overridden by secret)
```

### Setting the API Key Secret

For security, set the `AUTH_KEY_SECRET` as a Cloudflare Worker secret instead of storing it in `wrangler.toml`:

```shell
npx wrangler secret put AUTH_KEY_SECRET
```

This command will prompt you to enter the secret value. Press `Enter` to confirm.

## Development

Run the worker locally for development:

```shell
npm run dev
```

The worker will start on `http://localhost:4897` and you can test your endpoints locally.

## Deployment

Deploy the worker to Cloudflare:

```shell
npm run deploy
```

After deployment, your worker will be available at `https://<your-worker-name>.<your-subdomain>.workers.dev`

## API Authentication

The worker uses API key authentication via the `x-api-key` header:

- **GET requests**: Authentication is optional unless `PRIVATE_BUCKET` is set to `"1"`
- **POST, PATCH, PUT, DELETE requests**: Authentication is required
- **OPTIONS requests**: No authentication required (for CORS preflight)

### Example Request

```bash
curl -X PUT https://your-worker.workers.dev/path/to/file.txt \
  -H "x-api-key: your-api-key" \
  -H "Content-Type: application/octet-stream" \
  --data-binary @file.txt
```

## API Endpoints

- `GET /:key` - Download a file
- `PUT /:key` - Upload a file
- `PATCH /` - Update metadata
- `DELETE /:key` - Delete a file
- `POST /mpu/create/:key` - Create a multipart upload
- `PUT /mpu/:key` - Upload a part
- `POST /mpu/complete/:key` - Complete a multipart upload
- `DELETE /mpu/:key` - Abort a multipart upload
- `GET /support_mpu` - Check multipart upload support
- `GET /` - Health check endpoint

## Idea

Idea from repository: https://github.com/jw-12138/r2-uploader-example-worker