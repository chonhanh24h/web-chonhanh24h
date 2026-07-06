To avoid long waiting times for users when posting content, you should use an intermediate upload process (Pre-signed URL or direct upload to the Cloud).

Note: In the generated code, any information that needs to be retrieved from AWS S3 (e.g., secret key, etc.) should be placed as an environment variable with a comment explaining its purpose.

Step 1: Select Image & Preview:
    Users select images from their computers.

    Use URL.createObjectURL(file) to create a temporary URL and display a preview immediately on the interface without uploading to the server.

    Allow multiple images upload.

    User can remove images before submit.

    Maximum images: 5 images.

    Maximum file size: 10MB.

    Allowed file types: JPG, JPEG, PNG, WEBP, GIF.

Step 2: Request Upload URL (Important):
    Instead of sending the binary file directly via api-gateway -> post-service (causing overload), send a request to the post-service to request a Presigned URL (for AWS S3).

Step 3: Upload Image to AWS S3:
    The frontend uses the URL received in step 2 to push the file directly to AWS S3.

    This method completely reduces the load on your backend system.

Step 4: Submit listing data:
    After successful upload, AWS S3 will return an image_url.

    The frontend sends the image_url along with the title, price, and description information to the post-service to complete saving the listing to MongoDB.