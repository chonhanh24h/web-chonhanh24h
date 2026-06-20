# Edit Post Feature Implementation Plan

## 1. Route Setup (SEO URL)
- **Path:** `/chinh-sua-tin-dang/[id]`
- Create a new Next.js App Router dynamic route: `src/app/post/[id]/page.tsx` and config next to map with `/chinh-sua-tin-dang/[id]`
- This ensures the URL is SEO friendly and correctly handles dynamic post IDs for editing.

## 2. Form UI Construction
- Refer to `src/app/post/page.tsx` to replicate the creation form's UI and validation logic.
- Use `react-hook-form` with `zodResolver` for form state management and validation.
- Maintain consistent UI components: category dropdown, city dropdown, price formatting, content textarea, and the image upload drag-and-drop zone.
- Include the "terms acceptance" checkbox if required for updates.

## 3. Data Fetching and Form Population (GET)
- Extract the `id` from the page parameters.
- Call the API endpoint: `GET /posts/{id}` inside a `useEffect` (or fetch server-side if preferred, but keeping client-side like creation is simpler).
- Parse the retrieved data and use the `reset` function from `useForm` to populate the corresponding form fields (`title`, `categoryID`, `cityID`, `post_type`, `price`, `content`, `address`, `user_type`, `user_name`, `user_email`, `user_phone`).
- For images: Load the existing images from the fetched post data into the `imagePreviews` state so the user can see them, and track them separately from new file uploads to avoid re-uploading existing images.

## 4. Form Submission (PUT)
- During the `onSubmit` handler, first upload any **newly added** images to S3 (requesting presigned URLs and putting to S3 as done in the create flow).
- Combine the URLs of the previously existing images (that weren't deleted) with the newly uploaded S3 URLs.
- Construct the final payload containing the updated form fields and the combined image URLs array.
- Call the API endpoint: `PUT /posts/{id}` to save the changes.
- Upon success, redirect the user back to the post detail page (e.g., `/posts/{id}` or the new SEO URL structure).
