package com.kooptick.jooptick.demo;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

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

  private HostfullyIds getHostfullyIds(Kooptian kooptian) {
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
            KtdbTable.CLIENT)
        .forEach(table -> razeKooptianTable(table, kooptian));
  }

  private void razeHostfullyOrderTables(ImmutableSet<HostfullyOrderId> orders) {
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_BOOKING_ORDER_REVISION, orders);
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_BOOKING_ORDER, orders);
  }

  private void razeHostfullyLeadTables(ImmutableSet<HostfullyLeadId> leads) {
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_BOOKING_LEAD_REVISION, leads);
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_BOOKING_LEAD, leads);
  }

  private void razeHostfullyClientTables(ImmutableSet<HostfullyOwnerId> owners) {
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_CLIENT_REVISION, owners);
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_CLIENT, owners);
  }

  private void razeHostfullyRealtyTables(ImmutableSet<HostfullyPropertyId> properties) {
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_REALTY_REVISION, properties);
    ktdb.admin().deleteHostfullyRows(KtdbTable.HOSTFULLY_REALTY, properties);
  }

  private void razeBottomLevelEntities(Kooptian kooptian) {
    ImmutableList.of(
            KtdbTable.REQ_REP_HISTORY,
            KtdbTable.EVENT,
            KtdbTable.KOOPTIAN_REVISION,
            KtdbTable.KOOPTIAN_SUBSCRIPTION_REVISION,
            KtdbTable.KOOPTIAN_SUBSCRIPTION,
            KtdbTable.BLOB_UPLOAD_DOWNLOAD_URL,
            KtdbTable.RAW_JSON_KOOPTIAN,
            KtdbTable.KOOPTIAN)
        .forEach(table -> razeKooptianTable(table, kooptian));
  }

  private void razeVendorImportTables(String vendorKey) {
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
