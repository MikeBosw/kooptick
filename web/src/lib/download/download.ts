const download = (blob: Blob, name: string): void => {
  // Courtesy of https://stackoverflow.com/questions/50694881/how-to-download-file-in-react-js
  // Create blob link to download
  if (!name.match(/^[a-zA-Z0-9. \\-]*$/)) {
    // this could be a hacker
    throw new Error(`illegal chars: ${name}`)
  }
  const url = window.URL.createObjectURL(new Blob([blob]))
  const link = document.createElement("a")
  link.href = url
  link.setAttribute("download", name)
  // Append to html link element page
  document.body.appendChild(link)
  // Start download
  link.click()
  // Clean up and remove the link
  link.parentNode?.removeChild(link)
}

export default download
