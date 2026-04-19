const cloudinary = require('cloudinary').v2;
cloudinary.config({
    cloud_name: 'dpog04bxc',
    api_key: '126258652992142',
    api_secret: 'P_rcCj5mMKfG3rz-MPKXjFQFVsQ'
});
cloudinary.uploader.upload('https://picsum.photos/200', function(error, result) {
    if(error) console.log("CLOUDINARY ERROR:", error);
    else console.log("SUCCESS:", result);
});
