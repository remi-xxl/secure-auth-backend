
import { v2 as cloudinary } from "cloudinary";


cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:process.env.CLOUDINARY_API_KEY,
    api_secret:process.env.CLOUDINARY_API_SECRET,
});





export const uploadToCloudinary = (buffer, folder = "avatar") => {
    return new Promise((resolve, reject) => {


        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "image",
                transformation: [
                    {width: 300, height: 300, crop: "fill", gravity:"face"},

                ],
            },
            (error, result) => {
                if(error) return reject(error);
                resolve(result)
            }
        );

        import("streamifier").then(({ default: streamifier}) => {
            streamifier.createReadStream(buffer).pipe(stream);
        });
    });
};


export default cloudinary;




