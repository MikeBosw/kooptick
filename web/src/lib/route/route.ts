import { useRouter } from "next/router"

export const useGoTo = (path: string): (() => void) => {
  const router = useRouter()
  return () => router.push(path).then()
}
