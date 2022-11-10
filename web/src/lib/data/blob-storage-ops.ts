import { gql } from "@apollo/client"
import { useStream } from "./data-ops"

const INIT_BLOB_STORAGE_URLS = gql`
  query InitBlobStorageUrls($username: String!) {
    blob_upload_download_url(where: { kooptian: { username: { _eq: $username } } }) {
      download_url
      upload_url
    }
  }
`

const STREAM_BLOB_STORAGE_URLS = gql`
  subscription StreamBlobStorageUrls($username: String!) {
    blob_upload_download_url(where: { kooptian: { username: { _eq: $username } } }) {
      download_url
      upload_url
    }
  }
`

export const useBlobStorage = () => {
  console.log({ INIT_BLOB_STORAGE_URLS, STREAM_BLOB_STORAGE_URLS })
}
