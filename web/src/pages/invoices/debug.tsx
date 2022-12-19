import InvoicesPage from "../../component/pages/invoices/invoices-page"
import InvoicesPageDebug from "../../component/pages/invoices/invoices-page-debug"
import { IS_DEV } from "../../lib/env/env"

const Page = IS_DEV ? InvoicesPageDebug : InvoicesPage

export default Page
