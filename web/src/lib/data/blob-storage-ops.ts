import { gql } from "@apollo/client"
import { useStream } from "./data-ops"
import Arrays from "../arrays"
import { NamedKtgResult } from "../ktg/ktg"
import { InitBlobStorageUrlsQuery } from "../../generated/graphql"

Arrays.extend()

const INIT_BLOB_STORAGE_URLS = gql`
  query InitBlobStorageUrls($username: String!) {
    blob_upload_download_url(where: { kooptian: { username: { _eq: $username } } }) {
      download_url
      upload_url
      purpose
    }
  }
`

const STREAM_BLOB_STORAGE_URLS = gql`
  subscription StreamBlobStorageUrls($username: String!) {
    blob_upload_download_url(where: { kooptian: { username: { _eq: $username } } }) {
      download_url
      upload_url
      purpose
    }
  }
`

export type BlobStorage = { readonly upload_url: string; readonly download_url: string }

export const useBlobStorage = (): NamedKtgResult<BlobStorage | null> => {
  return useStream<InitBlobStorageUrlsQuery, BlobStorage | null>(
    "blob storage URLs",
    INIT_BLOB_STORAGE_URLS,
    STREAM_BLOB_STORAGE_URLS,
    {
      reify: (data) => {
        return data.blob_upload_download_url.first() || null
      },
    },
    undefined
  )
}
