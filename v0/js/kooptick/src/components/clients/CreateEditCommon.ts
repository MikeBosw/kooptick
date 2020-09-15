import { Accountant } from '../../services/accountant'
import { InvoiceClient } from '../../entity/accounting/InvoiceClient'

export const createOrUpdateFee = async (
  accountant: Accountant,
  userId: string,
  newPercentage?: string,
  client?: InvoiceClient
) => {
  if (newPercentage === undefined) {
    return undefined
  }
  const percentage = Number(newPercentage)
  if (!client?.managementFeeFormula) {
    const toCreate = {
      userId: userId,
      percentage
    }
    const step = await accountant.createManagementFeeFormula(toCreate)
    step.ifFailure(error =>
      console.log('failed to create management fee formula', toCreate, 'due to error:', error)
    )
    return step.orElseThrow()
  }
  if (client.managementFeeFormula.percentage === percentage) {
    return client.managementFeeFormula
  }
  const toUpdate = {
    id: client.managementFeeFormula.id,
    userId: userId,
    percentage
  }
  const step = await accountant.updateManagementFeeFormula(toUpdate)
  step.ifFailure(error =>
    console.log('failed to update management fee formula', toUpdate, 'due to error:', error)
  )
  return step.orElseThrow()
}
