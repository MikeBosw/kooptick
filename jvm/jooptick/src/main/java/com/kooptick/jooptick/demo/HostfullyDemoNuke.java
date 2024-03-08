package com.kooptick.jooptick.demo;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.hostfully.HostfullyDemoBlobProvider;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.KtdbTable;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.util.Optional;
import javax.inject.Inject;

public final class HostfullyDemoNuke {
  private static final FluentLogger logger = forEnclosingClass();
  private final HostfullyDemoBlobProvider demo;
  private final Ktdb ktdb;

  @Inject
  HostfullyDemoNuke(HostfullyDemoBlobProvider demo, Ktdb ktdb) {
    this.demo = demo;
    this.ktdb = ktdb;
  }

  public void raze() {
    final var kooptianMaybe = getDemoKooptian();
    if (kooptianMaybe.isEmpty()) {
      logger.atInfo().log("demo kooptian already deleted, not doing anything");
      return;
    }
    final var kooptian = kooptianMaybe.get();
    final var hostfullyIds = getHostfullyIds(kooptian);
    final var vendorKey = getVendorKey(kooptian);
    logger.atInfo().log("demo kooptian found, nuking data for %s", kooptian);
    razeTopLevelEntities(kooptian);
    razeHostfullyOrderTables(hostfullyIds.orders());
    razeHostfullyLeadTables(hostfullyIds.leads());
    razeHostfullyClientTables(hostfullyIds.owners());
    razeHostfullyRealtyTables(hostfullyIds.properties());
    razeBottomLevelEntities(kooptian);
    razeVendorImportTables(vendorKey);
  }

  private Optional<Kooptian> getDemoKooptian() {
    return ktdb.findKooptian(demo.demoUsername());
  }

  @VisibleForTesting
  HostfullyIds getHostfullyIds(Kooptian kooptian) {
    final var maybe = ktdb.of(kooptian).getHostfullyBlobLatest();
    if (maybe.isEmpty()) {
      return new HostfullyIds(
          ImmutableSet.of(), ImmutableSet.of(), ImmutableSet.of(), ImmutableSet.of());
    }
    HostfullyImpBlob blob = maybe.get();
    final var orders =
        blob.properties().orElse(ImmutableList.of()).stream()
            .map(HostfullyProperty::orders)
            .flatMap(o -> o.orElseNoOrders().stream())
            .map(HostfullyOrder::orderId)
            .map(Optional::orElseThrow)
            .collect(ImmutableSet.toImmutableSet());
    final var leads =
        blob.properties().orElse(ImmutableList.of()).stream()
            .map(HostfullyProperty::leads)
            .flatMap(o -> o.orElseNoLeads().stream())
            .map(HostfullyLead::id)
            .collect(ImmutableSet.toImmutableSet());
    final var owners =
        blob.owners().orElse(ImmutableSet.of()).stream()
            .map(HostfullyOwner::id)
            .collect(ImmutableSet.toImmutableSet());
    final var properties =
        blob.properties().orElse(ImmutableList.of()).stream()
            .map(HostfullyProperty::id)
            .collect(ImmutableSet.toImmutableSet());
    return new HostfullyIds(orders, leads, owners, properties);
  }

  private String getVendorKey(Kooptian kooptian) {
    return ktdb.admin().getHostfullyCredentials(kooptian).uuidOrApiKey();
  }

  private void razeTopLevelEntities(Kooptian kooptian) {
    ImmutableList<KtdbTable> tables =
        ImmutableList.of(
            KtdbTable.ACTIVITY_REVISION,
            KtdbTable.ACTIVITY,
            KtdbTable.BOOKING_REVISION,
            KtdbTable.BOOKING,
            KtdbTable.IMPORT_REFRESH_HISTORY,
            KtdbTable.IMPORT_REFRESH_REQUEST,
            KtdbTable.IMPORT_REQUEST,
            KtdbTable.INVOICE_ACTIVITY_REVISION,
            KtdbTable.INVOICE_ACTIVITY,
            KtdbTable.INVOICE_BOOKING_REVISION,
            KtdbTable.INVOICE_BOOKING,
            KtdbTable.INVOICE_EMAIL,
            KtdbTable.INVOICE_REVISION,
            KtdbTable.INVOICE,
            KtdbTable.BOOKING_VALUATION_REVISION,
            KtdbTable.BOOKING_VALUATION,
            KtdbTable.INVOICE_VALUATION_REVISION,
            KtdbTable.INVOICE_VALUATION,
            KtdbTable.REALTY_REVISION,
            KtdbTable.REALTY,
            KtdbTable.CLIENT_REVISION,
            KtdbTable.CLIENT);
    logger.atInfo().log("nuking data in %s tables for %s", tables.size(), kooptian);
    tables.forEach(table -> razeKooptianTable(table, kooptian));
  }

  private void razeHostfullyOrderTables(ImmutableSet<HostfullyOrderId> orders) {
    logger.atInfo().log("nuking hostfully order tables for %s orders", orders.size());
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_BOOKING_ORDER_REVISION, orders);
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_BOOKING_ORDER, orders);
  }

  private void razeHostfullyLeadTables(ImmutableSet<HostfullyLeadId> leads) {
    logger.atInfo().log("nuking hostfully lead tables for %s leads", leads.size());
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_BOOKING_LEAD_REVISION, leads);
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_BOOKING_LEAD, leads);
  }

  private void razeHostfullyClientTables(ImmutableSet<HostfullyOwnerId> owners) {
    logger.atInfo().log("nuking hostfully client tables for %s owners", owners.size());
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_CLIENT_REVISION, owners);
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_CLIENT, owners);
  }

  private void razeHostfullyRealtyTables(ImmutableSet<HostfullyPropertyId> properties) {
    logger.atInfo().log("nuking hostfully realty tables for %s properties", properties.size());
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_REALTY_REVISION, properties);
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_REALTY, properties);
  }

  private void razeBottomLevelEntities(Kooptian kooptian) {
    ImmutableList<KtdbTable> tables =
        ImmutableList.of(
            KtdbTable.REQ_REP_HISTORY,
            KtdbTable.EVENT,
            KtdbTable.KOOPTIAN_REVISION,
            KtdbTable.KOOPTIAN_SUBSCRIPTION_REVISION,
            KtdbTable.KOOPTIAN_SUBSCRIPTION,
            KtdbTable.BLOB_UPLOAD_DOWNLOAD_URL,
            KtdbTable.RAW_JSON_KOOPTIAN,
            KtdbTable.KOOPTIAN);
    logger.atInfo().log("nuking data in %s tables for %s", tables.size(), kooptian);
    tables.forEach(table -> razeKooptianTable(table, kooptian));
  }

  private void razeVendorImportTables(String vendorKey) {
    logger.atInfo().log("nuking vendor import tables");
    ktdb.admin().deleteVendorRows(KtdbTable.VENDOR_IMPORT_STATE, vendorKey);
    ktdb.admin().deleteVendorRows(KtdbTable.VENDOR_IMPORT_STATE_BLOB_REVISION, vendorKey);
  }

  private void razeKooptianTable(KtdbTable table, Kooptian kooptian) {
    ktdb.admin().deleteKooptianRows(table, kooptian);
  }

  @RecordBuilder
  record HostfullyIds(
      ImmutableSet<HostfullyOrderId> orders /* HostfullyLeadId here is not a bug */,
      ImmutableSet<HostfullyLeadId> leads,
      ImmutableSet<HostfullyOwnerId> owners,
      ImmutableSet<HostfullyPropertyId> properties) {}
}
