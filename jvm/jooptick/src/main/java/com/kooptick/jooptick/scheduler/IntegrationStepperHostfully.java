package com.kooptick.jooptick.scheduler;

import static com.google.common.base.Preconditions.checkArgument;

import com.kooptick.jooptick.common.error.RateLimitException;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.hostfully.HostfullyClient;
import com.kooptick.jooptick.scheduler.entity.ImportBlobHostfully;
import com.kooptick.jooptick.scheduler.entity.ImportStatus;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class IntegrationStepperHostfully implements IntegrationStepper {
  private final HostfullyClient hostfully;

  @Inject
  IntegrationStepperHostfully(HostfullyClient hostfully) {
    this.hostfully = hostfully;
  }

  @SuppressWarnings("OptionalIsPresent")
  @Override
  public IntegrationStep getNextStep(ImportTask task) {
    checkArgument(task.importState().status() != ImportStatus.TERMINATED);
    checkArgument(task.taskStatus() != ImportTask.Status.AVAILABLE);
    var hostfullyBlobMaybe = task.importState().blobFromHostfully();
    if (hostfullyBlobMaybe.flatMap(ImportBlobHostfully::agency).isEmpty()) {
      return () -> initHostfullyAgency(task);
    }
    var hostfullyBlob = hostfullyBlobMaybe.get();
    if (hostfullyBlob.properties().isEmpty()) {
      return () -> initHostfullyPropertyUids(task);
    }
    var hostfullyProperties = hostfullyBlob.properties().get();
    var propertyWithoutBlob =
        hostfullyProperties.stream().filter(p -> p.blob().isEmpty()).findAny();
    if (propertyWithoutBlob.isPresent()) {
      return () -> initHostfullyPropertyBlob(task, propertyWithoutBlob.get());
    }
    var propertyWithoutLeads =
        hostfullyProperties.stream().filter(p -> p.leads().isEmpty()).findAny();
    if (propertyWithoutLeads.isPresent()) {
      return () -> initLeads(task, propertyWithoutLeads.get());
    }
    var propertyWithoutOrders =
        hostfullyProperties.stream().filter(p -> p.orders().isEmpty()).findAny();
    if (propertyWithoutOrders.isPresent()) {
      return () -> initOrders(task, propertyWithoutOrders.get());
    }
    var propertyWithoutOwner =
        hostfullyProperties.stream().filter(p -> p.owner().isEmpty()).findAny();
    if (propertyWithoutOwner.isPresent()) {
      return () -> initOwner(task, propertyWithoutOwner.get());
    }
    return () -> task.withImportState(task.importState().withStatus(ImportStatus.TERMINATED));
  }

  ImportTask initOwner(ImportTask task, HostfullyProperty hostfullyProperty) {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  ImportTask initOrders(ImportTask task, HostfullyProperty hostfullyProperty) {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  ImportTask initLeads(ImportTask task, HostfullyProperty hostfullyProperty) {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  private ImportTask initHostfullyPropertyBlob(
      ImportTask task, HostfullyProperty hostfullyProperty) {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  ImportTask initHostfullyPropertyUids(ImportTask task) {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  ImportTask initHostfullyAgency(ImportTask task) throws RateLimitException {
    hostfully.withCredentials(task).getAgency();
    throw new UnsupportedOperationException();
  }
}
