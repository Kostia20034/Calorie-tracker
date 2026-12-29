import io
from unittest.mock import MagicMock

import pytest
from botocore.exceptions import EndpointConnectionError

from app.storage import s3


@pytest.fixture
def fake_client(monkeypatch):
    """Replace the real AWS client, but run our own code for real."""
    client = MagicMock()
    monkeypatch.setattr(s3.boto3, "client", MagicMock(return_value=client))
    monkeypatch.setattr(s3, "_s3_client", None)
    monkeypatch.setattr(
        s3,
        "settings",
        MagicMock(
            aws_access_key_id="id",
            aws_secret_access_key="secret",
            aws_s3_bucket="photos",
            aws_region="us-east-1",
        ),
    )
    return client


def test_save_file_uploads_the_photo(fake_client):
    key = s3.saveFile(b"photo", "lunch.jpg", "image/jpeg")

    assert key.endswith(".jpg")
    fake_client.put_object.assert_called_once_with(
        Bucket="photos", Key=key, Body=b"photo", ContentType="image/jpeg"
    )


def test_get_image_reads_the_photo_back(fake_client):
    fake_client.get_object.return_value = {
        "Body": io.BytesIO(b"photo"),
        "ContentType": "image/jpeg",
    }

    assert s3.getImage("abc.jpg") == {"bytes": b"photo", "content_type": "image/jpeg"}


def test_save_file_reports_when_aws_is_down(fake_client):
    fake_client.put_object.side_effect = EndpointConnectionError(endpoint_url="x")

    with pytest.raises(ValueError, match="temporarily unavailable"):
        s3.saveFile(b"photo", "lunch.jpg", "image/jpeg")


def test_save_file_needs_aws_settings(fake_client):
    s3.settings.aws_s3_bucket = ""

    with pytest.raises(ValueError, match="not configured"):
        s3.saveFile(b"photo", "lunch.jpg", "image/jpeg")
