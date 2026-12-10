from pathlib import PurePosixPath

from cloudinary_storage.storage import MediaCloudinaryStorage


class UploadedAssetCloudinaryStorage(MediaCloudinaryStorage):
    def _get_resource_type(self, name):
        if PurePosixPath(name).suffix.lower() == ".pdf":
            return "raw"
        return "image"
