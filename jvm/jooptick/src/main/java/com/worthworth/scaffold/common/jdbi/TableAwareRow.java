package com.worthworth.scaffold.common.jdbi;

import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableTable;
import com.google.common.collect.Sets;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.util.Set;
import org.jdbi.v3.core.generic.GenericType;
import org.jdbi.v3.core.mapper.ColumnMapper;
import org.jdbi.v3.core.mapper.NoSuchMapperException;
import org.jdbi.v3.core.statement.StatementContext;

/**
 * Makes it possible to distinguish columns with the same name from one another by specifying the
 * table name. Incredibly, {@link ResultSet} and {@link org.jdbi.v3.core.result.RowView} do not
 * support this, such that one would have to define an alias for every ambiguous column.
 *
 * <p>{@link TableAwareRow} allows us to write the following without having to worry about the order
 * of column names: {@code select * from foo inner join bar on foo.bar_id = bar.id}
 */
public final class TableAwareRow {
  private final ResultSet rs;
  private final StatementContext ctx;
  private final Meta meta;

  public TableAwareRow(ResultSet rs, StatementContext ctx) {
    this.rs = rs;
    this.meta = constructMeta(rs);
    this.ctx = ctx;
  }

  private Meta constructMeta(ResultSet rs) {
    var columnPositionByTableAndName = ImmutableTable.<String, String, Integer>builder();
    var tableByColumnPosition = ImmutableMap.<Integer, String>builder();
    var firstColumnPositionByName = ImmutableMap.<String, Integer>builder();
    Set<String> columnNamesSeen = Sets.newHashSet();
    try {
      ResultSetMetaData meta = rs.getMetaData();
      int count = meta.getColumnCount();
      for (int colPos = 1; colPos <= count; colPos++) {
        String table = meta.getTableName(colPos);
        String name = meta.getColumnName(colPos);
        columnPositionByTableAndName.put(table, name, colPos);
        tableByColumnPosition.put(colPos, table);
        if (!columnNamesSeen.contains(name)) {
          firstColumnPositionByName.put(name, colPos);
        }
        columnNamesSeen.add(name);
      }
    } catch (SQLException e) {
      throw new RuntimeException(e);
    }
    return new Meta(
        columnPositionByTableAndName.build(),
        tableByColumnPosition.build(),
        firstColumnPositionByName.build());
  }

  public RowOfTable table(String table) {
    return new RowOfTable(table);
  }

  public class RowOfTable {
    private final String table;

    private RowOfTable(String table) {
      this.table = table;
    }

    public <T> T getColumn(String name, Class<T> type) {
      ColumnMapper<T> mapper =
          ctx.findColumnMapperFor(type)
              .orElseThrow(
                  () -> new NoSuchMapperException("No column mapper registered for " + type));
      try {
        Integer position = meta.columnPositionByTableAndName.get(table, name);
        if (position == null) {
          throw new IllegalArgumentException(
              "Column %s does not exist in table %s".formatted(name, table));
        }
        return mapper.map(rs, position, ctx);
      } catch (SQLException e) {
        throw new RuntimeException(e);
      }
    }
  }

  /** Returns the first column of the given column name, whichever table that may be. */
  public <T> Column<T> getColumn(String name, Class<T> type) {
    ColumnMapper<T> mapper =
        ctx.findColumnMapperFor(type)
            .orElseThrow(
                () -> new NoSuchMapperException("No column mapper registered for " + type));
    return getColumnMapped(name, mapper);
  }

  /** Returns the first column of the given column name, whichever table that may be. */
  public <T> Column<T> getColumn(String name, GenericType<T> type) {
    ColumnMapper<T> mapper =
        ctx.findColumnMapperFor(type)
            .orElseThrow(
                () -> new NoSuchMapperException("No column mapper registered for " + type));
    return getColumnMapped(name, mapper);
  }

  private <T> Column<T> getColumnMapped(String name, ColumnMapper<T> mapper) {
    Integer position = meta.firstColumnPositionByName.get(name);
    T value;
    try {
      value = mapper.map(rs, position, ctx);
    } catch (SQLException e) {
      throw new RuntimeException(e);
    }
    return new Column<>(value, meta.tableByColumnPosition.get(position));
  }

  public record Column<T>(T value, String table) {}

  private record Meta(
      ImmutableTable<String, String, Integer> columnPositionByTableAndName,
      ImmutableMap<Integer, String> tableByColumnPosition,
      /* The position of the first column found that has the given name. */
      ImmutableMap<String, Integer> firstColumnPositionByName) {}
}
