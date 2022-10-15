import { gql } from "@apollo/client"
import * as Apollo from "@apollo/client"
export type Maybe<T> = T | null
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: string
  String: string
  Boolean: boolean
  Int: number
  Float: number
  _int8: any
  _text: any
  jsonb: any
  numeric: any
  timestamptz: any
  uuid: any
}

/** Boolean expression to compare columns of type "Boolean". All fields are combined with logical 'AND'. */
export type BooleanComparisonExp = {
  readonly _eq?: Maybe<Scalars["Boolean"]>
  readonly _gt?: Maybe<Scalars["Boolean"]>
  readonly _gte?: Maybe<Scalars["Boolean"]>
  readonly _in?: Maybe<ReadonlyArray<Scalars["Boolean"]>>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  readonly _lt?: Maybe<Scalars["Boolean"]>
  readonly _lte?: Maybe<Scalars["Boolean"]>
  readonly _neq?: Maybe<Scalars["Boolean"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["Boolean"]>>
}

/** Boolean expression to compare columns of type "Int". All fields are combined with logical 'AND'. */
export type IntComparisonExp = {
  readonly _eq?: Maybe<Scalars["Int"]>
  readonly _gt?: Maybe<Scalars["Int"]>
  readonly _gte?: Maybe<Scalars["Int"]>
  readonly _in?: Maybe<ReadonlyArray<Scalars["Int"]>>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  readonly _lt?: Maybe<Scalars["Int"]>
  readonly _lte?: Maybe<Scalars["Int"]>
  readonly _neq?: Maybe<Scalars["Int"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["Int"]>>
}

/** Boolean expression to compare columns of type "String". All fields are combined with logical 'AND'. */
export type StringComparisonExp = {
  readonly _eq?: Maybe<Scalars["String"]>
  readonly _gt?: Maybe<Scalars["String"]>
  readonly _gte?: Maybe<Scalars["String"]>
  /** does the column match the given case-insensitive pattern */
  readonly _ilike?: Maybe<Scalars["String"]>
  readonly _in?: Maybe<ReadonlyArray<Scalars["String"]>>
  /** does the column match the given POSIX regular expression, case insensitive */
  readonly _iregex?: Maybe<Scalars["String"]>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  /** does the column match the given pattern */
  readonly _like?: Maybe<Scalars["String"]>
  readonly _lt?: Maybe<Scalars["String"]>
  readonly _lte?: Maybe<Scalars["String"]>
  readonly _neq?: Maybe<Scalars["String"]>
  /** does the column NOT match the given case-insensitive pattern */
  readonly _nilike?: Maybe<Scalars["String"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["String"]>>
  /** does the column NOT match the given POSIX regular expression, case insensitive */
  readonly _niregex?: Maybe<Scalars["String"]>
  /** does the column NOT match the given pattern */
  readonly _nlike?: Maybe<Scalars["String"]>
  /** does the column NOT match the given POSIX regular expression, case sensitive */
  readonly _nregex?: Maybe<Scalars["String"]>
  /** does the column NOT match the given SQL regular expression */
  readonly _nsimilar?: Maybe<Scalars["String"]>
  /** does the column match the given POSIX regular expression, case sensitive */
  readonly _regex?: Maybe<Scalars["String"]>
  /** does the column match the given SQL regular expression */
  readonly _similar?: Maybe<Scalars["String"]>
}

/** Boolean expression to compare columns of type "_int8". All fields are combined with logical 'AND'. */
export type Int8ComparisonExp = {
  readonly _eq?: Maybe<Scalars["_int8"]>
  readonly _gt?: Maybe<Scalars["_int8"]>
  readonly _gte?: Maybe<Scalars["_int8"]>
  readonly _in?: Maybe<ReadonlyArray<Scalars["_int8"]>>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  readonly _lt?: Maybe<Scalars["_int8"]>
  readonly _lte?: Maybe<Scalars["_int8"]>
  readonly _neq?: Maybe<Scalars["_int8"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["_int8"]>>
}

/** Boolean expression to compare columns of type "_text". All fields are combined with logical 'AND'. */
export type TextComparisonExp = {
  readonly _eq?: Maybe<Scalars["_text"]>
  readonly _gt?: Maybe<Scalars["_text"]>
  readonly _gte?: Maybe<Scalars["_text"]>
  readonly _in?: Maybe<ReadonlyArray<Scalars["_text"]>>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  readonly _lt?: Maybe<Scalars["_text"]>
  readonly _lte?: Maybe<Scalars["_text"]>
  readonly _neq?: Maybe<Scalars["_text"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["_text"]>>
}

/** activity pertaining to a client. For example, shower door repairs or a one-time reimbursement. A negative cost_cents value indicates that there were proceeds instead of costs. */
export type Activity = {
  readonly __typename?: "activity"
  /** An array relationship */
  readonly activity_revisions: ReadonlyArray<ActivityRevision>
  /** An aggregate relationship */
  readonly activity_revisions_aggregate: ActivityRevisionAggregate
  /** An object relationship */
  readonly client?: Maybe<Client>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents: Scalars["Int"]
  readonly details: Scalars["String"]
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly invoice_activities: ReadonlyArray<InvoiceActivity>
  /** An aggregate relationship */
  readonly invoice_activities_aggregate: InvoiceActivityAggregate
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptian_id: Scalars["uuid"]
  readonly name: Scalars["String"]
  /** An object relationship */
  readonly realty?: Maybe<Realty>
  readonly realty_id?: Maybe<Scalars["uuid"]>
}

/** activity pertaining to a client. For example, shower door repairs or a one-time reimbursement. A negative cost_cents value indicates that there were proceeds instead of costs. */
export type ActivityActivityRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityRevisionOrderBy>>
  where?: Maybe<ActivityRevisionBoolExp>
}

/** activity pertaining to a client. For example, shower door repairs or a one-time reimbursement. A negative cost_cents value indicates that there were proceeds instead of costs. */
export type ActivityActivityRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityRevisionOrderBy>>
  where?: Maybe<ActivityRevisionBoolExp>
}

/** activity pertaining to a client. For example, shower door repairs or a one-time reimbursement. A negative cost_cents value indicates that there were proceeds instead of costs. */
export type ActivityInvoiceActivitiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

/** activity pertaining to a client. For example, shower door repairs or a one-time reimbursement. A negative cost_cents value indicates that there were proceeds instead of costs. */
export type ActivityInvoiceActivitiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

/** aggregated selection of "activity" */
export type ActivityAggregate = {
  readonly __typename?: "activity_aggregate"
  readonly aggregate?: Maybe<ActivityAggregateFields>
  readonly nodes: ReadonlyArray<Activity>
}

/** aggregate fields of "activity" */
export type ActivityAggregateFields = {
  readonly __typename?: "activity_aggregate_fields"
  readonly avg?: Maybe<ActivityAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<ActivityMaxFields>
  readonly min?: Maybe<ActivityMinFields>
  readonly stddev?: Maybe<ActivityStddevFields>
  readonly stddev_pop?: Maybe<ActivityStddevPopFields>
  readonly stddev_samp?: Maybe<ActivityStddevSampFields>
  readonly sum?: Maybe<ActivitySumFields>
  readonly var_pop?: Maybe<ActivityVarPopFields>
  readonly var_samp?: Maybe<ActivityVarSampFields>
  readonly variance?: Maybe<ActivityVarianceFields>
}

/** aggregate fields of "activity" */
export type ActivityAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "activity" */
export type ActivityAggregateOrderBy = {
  readonly avg?: Maybe<ActivityAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<ActivityMaxOrderBy>
  readonly min?: Maybe<ActivityMinOrderBy>
  readonly stddev?: Maybe<ActivityStddevOrderBy>
  readonly stddev_pop?: Maybe<ActivityStddevPopOrderBy>
  readonly stddev_samp?: Maybe<ActivityStddevSampOrderBy>
  readonly sum?: Maybe<ActivitySumOrderBy>
  readonly var_pop?: Maybe<ActivityVarPopOrderBy>
  readonly var_samp?: Maybe<ActivityVarSampOrderBy>
  readonly variance?: Maybe<ActivityVarianceOrderBy>
}

/** input type for inserting array relation for remote table "activity" */
export type ActivityArrRelInsertInput = {
  readonly data: ReadonlyArray<ActivityInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<ActivityOnConflict>
}

/** aggregate avg on columns */
export type ActivityAvgFields = {
  readonly __typename?: "activity_avg_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "activity" */
export type ActivityAvgOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "activity". All fields are combined with a logical 'AND'. */
export type ActivityBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<ActivityBoolExp>>
  readonly _not?: Maybe<ActivityBoolExp>
  readonly _or?: Maybe<ReadonlyArray<ActivityBoolExp>>
  readonly activity_revisions?: Maybe<ActivityRevisionBoolExp>
  readonly client?: Maybe<ClientBoolExp>
  readonly client_id?: Maybe<UuidComparisonExp>
  readonly cost_cents?: Maybe<IntComparisonExp>
  readonly details?: Maybe<StringComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_activities?: Maybe<InvoiceActivityBoolExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly name?: Maybe<StringComparisonExp>
  readonly realty?: Maybe<RealtyBoolExp>
  readonly realty_id?: Maybe<UuidComparisonExp>
}

/** unique or primary key constraints on table "activity" */
export enum ActivityConstraint {
  /** unique or primary key constraint on columns "id" */
  ActivityPkey = "activity_pkey",
}

/** input type for incrementing numeric columns in table "activity" */
export type ActivityIncInput = {
  readonly cost_cents?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "activity" */
export type ActivityInsertInput = {
  readonly activity_revisions?: Maybe<ActivityRevisionArrRelInsertInput>
  readonly client?: Maybe<ClientObjRelInsertInput>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_activities?: Maybe<InvoiceActivityArrRelInsertInput>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty?: Maybe<RealtyObjRelInsertInput>
  readonly realty_id?: Maybe<Scalars["uuid"]>
}

/** aggregate max on columns */
export type ActivityMaxFields = {
  readonly __typename?: "activity_max_fields"
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
}

/** order by max() on columns of table "activity" */
export type ActivityMaxOrderBy = {
  readonly client_id?: Maybe<OrderBy>
  readonly cost_cents?: Maybe<OrderBy>
  readonly details?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type ActivityMinFields = {
  readonly __typename?: "activity_min_fields"
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
}

/** order by min() on columns of table "activity" */
export type ActivityMinOrderBy = {
  readonly client_id?: Maybe<OrderBy>
  readonly cost_cents?: Maybe<OrderBy>
  readonly details?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
}

/** response of any mutation on the table "activity" */
export type ActivityMutationResponse = {
  readonly __typename?: "activity_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<Activity>
}

/** input type for inserting object relation for remote table "activity" */
export type ActivityObjRelInsertInput = {
  readonly data: ActivityInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<ActivityOnConflict>
}

/** on_conflict condition type for table "activity" */
export type ActivityOnConflict = {
  readonly constraint: ActivityConstraint
  readonly update_columns?: ReadonlyArray<ActivityUpdateColumn>
  readonly where?: Maybe<ActivityBoolExp>
}

/** Ordering options when selecting data from "activity". */
export type ActivityOrderBy = {
  readonly activity_revisions_aggregate?: Maybe<ActivityRevisionAggregateOrderBy>
  readonly client?: Maybe<ClientOrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly cost_cents?: Maybe<OrderBy>
  readonly details?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_activities_aggregate?: Maybe<InvoiceActivityAggregateOrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly realty?: Maybe<RealtyOrderBy>
  readonly realty_id?: Maybe<OrderBy>
}

/** primary key columns input for table: activity */
export type ActivityPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** columns and relationships of "activity_revision" */
export type ActivityRevision = {
  readonly __typename?: "activity_revision"
  /** An object relationship */
  readonly activity: Activity
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents: Scalars["Int"]
  readonly details: Scalars["String"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly kooptian?: Maybe<Kooptian>
  readonly kooptian_id: Scalars["uuid"]
  readonly name: Scalars["String"]
  /** An object relationship */
  readonly realty?: Maybe<Realty>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
}

/** aggregated selection of "activity_revision" */
export type ActivityRevisionAggregate = {
  readonly __typename?: "activity_revision_aggregate"
  readonly aggregate?: Maybe<ActivityRevisionAggregateFields>
  readonly nodes: ReadonlyArray<ActivityRevision>
}

/** aggregate fields of "activity_revision" */
export type ActivityRevisionAggregateFields = {
  readonly __typename?: "activity_revision_aggregate_fields"
  readonly avg?: Maybe<ActivityRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<ActivityRevisionMaxFields>
  readonly min?: Maybe<ActivityRevisionMinFields>
  readonly stddev?: Maybe<ActivityRevisionStddevFields>
  readonly stddev_pop?: Maybe<ActivityRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<ActivityRevisionStddevSampFields>
  readonly sum?: Maybe<ActivityRevisionSumFields>
  readonly var_pop?: Maybe<ActivityRevisionVarPopFields>
  readonly var_samp?: Maybe<ActivityRevisionVarSampFields>
  readonly variance?: Maybe<ActivityRevisionVarianceFields>
}

/** aggregate fields of "activity_revision" */
export type ActivityRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<ActivityRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "activity_revision" */
export type ActivityRevisionAggregateOrderBy = {
  readonly avg?: Maybe<ActivityRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<ActivityRevisionMaxOrderBy>
  readonly min?: Maybe<ActivityRevisionMinOrderBy>
  readonly stddev?: Maybe<ActivityRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<ActivityRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<ActivityRevisionStddevSampOrderBy>
  readonly sum?: Maybe<ActivityRevisionSumOrderBy>
  readonly var_pop?: Maybe<ActivityRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<ActivityRevisionVarSampOrderBy>
  readonly variance?: Maybe<ActivityRevisionVarianceOrderBy>
}

/** input type for inserting array relation for remote table "activity_revision" */
export type ActivityRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<ActivityRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<ActivityRevisionOnConflict>
}

/** aggregate avg on columns */
export type ActivityRevisionAvgFields = {
  readonly __typename?: "activity_revision_avg_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "activity_revision" */
export type ActivityRevisionAvgOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "activity_revision". All fields are combined with a logical 'AND'. */
export type ActivityRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<ActivityRevisionBoolExp>>
  readonly _not?: Maybe<ActivityRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<ActivityRevisionBoolExp>>
  readonly activity?: Maybe<ActivityBoolExp>
  readonly client_id?: Maybe<UuidComparisonExp>
  readonly cost_cents?: Maybe<IntComparisonExp>
  readonly details?: Maybe<StringComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly name?: Maybe<StringComparisonExp>
  readonly realty?: Maybe<RealtyBoolExp>
  readonly realty_id?: Maybe<UuidComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "activity_revision" */
export enum ActivityRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  ActivityRevisionPkey = "activity_revision_pkey",
}

/** input type for incrementing numeric columns in table "activity_revision" */
export type ActivityRevisionIncInput = {
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "activity_revision" */
export type ActivityRevisionInsertInput = {
  readonly activity?: Maybe<ActivityObjRelInsertInput>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty?: Maybe<RealtyObjRelInsertInput>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type ActivityRevisionMaxFields = {
  readonly __typename?: "activity_revision_max_fields"
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** order by max() on columns of table "activity_revision" */
export type ActivityRevisionMaxOrderBy = {
  readonly client_id?: Maybe<OrderBy>
  readonly cost_cents?: Maybe<OrderBy>
  readonly details?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type ActivityRevisionMinFields = {
  readonly __typename?: "activity_revision_min_fields"
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** order by min() on columns of table "activity_revision" */
export type ActivityRevisionMinOrderBy = {
  readonly client_id?: Maybe<OrderBy>
  readonly cost_cents?: Maybe<OrderBy>
  readonly details?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** response of any mutation on the table "activity_revision" */
export type ActivityRevisionMutationResponse = {
  readonly __typename?: "activity_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<ActivityRevision>
}

/** input type for inserting object relation for remote table "activity_revision" */
export type ActivityRevisionObjRelInsertInput = {
  readonly data: ActivityRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<ActivityRevisionOnConflict>
}

/** on_conflict condition type for table "activity_revision" */
export type ActivityRevisionOnConflict = {
  readonly constraint: ActivityRevisionConstraint
  readonly update_columns?: ReadonlyArray<ActivityRevisionUpdateColumn>
  readonly where?: Maybe<ActivityRevisionBoolExp>
}

/** Ordering options when selecting data from "activity_revision". */
export type ActivityRevisionOrderBy = {
  readonly activity?: Maybe<ActivityOrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly cost_cents?: Maybe<OrderBy>
  readonly details?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly realty?: Maybe<RealtyOrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: activity_revision */
export type ActivityRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** select columns of table "activity_revision" */
export enum ActivityRevisionSelectColumn {
  /** column name */
  ClientId = "client_id",
  /** column name */
  CostCents = "cost_cents",
  /** column name */
  Details = "details",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Name = "name",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

/** input type for updating data in table "activity_revision" */
export type ActivityRevisionSetInput = {
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type ActivityRevisionStddevFields = {
  readonly __typename?: "activity_revision_stddev_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "activity_revision" */
export type ActivityRevisionStddevOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type ActivityRevisionStddevPopFields = {
  readonly __typename?: "activity_revision_stddev_pop_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "activity_revision" */
export type ActivityRevisionStddevPopOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type ActivityRevisionStddevSampFields = {
  readonly __typename?: "activity_revision_stddev_samp_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "activity_revision" */
export type ActivityRevisionStddevSampOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "activity_revision" */
export type ActivityRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: ActivityRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type ActivityRevisionStreamCursorValueInput = {
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type ActivityRevisionSumFields = {
  readonly __typename?: "activity_revision_sum_fields"
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "activity_revision" */
export type ActivityRevisionSumOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** update columns of table "activity_revision" */
export enum ActivityRevisionUpdateColumn {
  /** column name */
  ClientId = "client_id",
  /** column name */
  CostCents = "cost_cents",
  /** column name */
  Details = "details",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Name = "name",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

export type ActivityRevisionUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<ActivityRevisionIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<ActivityRevisionSetInput>
  readonly where: ActivityRevisionBoolExp
}

/** aggregate var_pop on columns */
export type ActivityRevisionVarPopFields = {
  readonly __typename?: "activity_revision_var_pop_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "activity_revision" */
export type ActivityRevisionVarPopOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type ActivityRevisionVarSampFields = {
  readonly __typename?: "activity_revision_var_samp_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "activity_revision" */
export type ActivityRevisionVarSampOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type ActivityRevisionVarianceFields = {
  readonly __typename?: "activity_revision_variance_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "activity_revision" */
export type ActivityRevisionVarianceOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** select columns of table "activity" */
export enum ActivitySelectColumn {
  /** column name */
  ClientId = "client_id",
  /** column name */
  CostCents = "cost_cents",
  /** column name */
  Details = "details",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Name = "name",
  /** column name */
  RealtyId = "realty_id",
}

/** input type for updating data in table "activity" */
export type ActivitySetInput = {
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
}

/** aggregate stddev on columns */
export type ActivityStddevFields = {
  readonly __typename?: "activity_stddev_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "activity" */
export type ActivityStddevOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type ActivityStddevPopFields = {
  readonly __typename?: "activity_stddev_pop_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "activity" */
export type ActivityStddevPopOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type ActivityStddevSampFields = {
  readonly __typename?: "activity_stddev_samp_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "activity" */
export type ActivityStddevSampOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
}

/** Streaming cursor of the table "activity" */
export type ActivityStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: ActivityStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type ActivityStreamCursorValueInput = {
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly cost_cents?: Maybe<Scalars["Int"]>
  readonly details?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
}

/** aggregate sum on columns */
export type ActivitySumFields = {
  readonly __typename?: "activity_sum_fields"
  readonly cost_cents?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "activity" */
export type ActivitySumOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
}

/** update columns of table "activity" */
export enum ActivityUpdateColumn {
  /** column name */
  ClientId = "client_id",
  /** column name */
  CostCents = "cost_cents",
  /** column name */
  Details = "details",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Name = "name",
  /** column name */
  RealtyId = "realty_id",
}

export type ActivityUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<ActivityIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<ActivitySetInput>
  readonly where: ActivityBoolExp
}

/** aggregate var_pop on columns */
export type ActivityVarPopFields = {
  readonly __typename?: "activity_var_pop_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "activity" */
export type ActivityVarPopOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type ActivityVarSampFields = {
  readonly __typename?: "activity_var_samp_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "activity" */
export type ActivityVarSampOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type ActivityVarianceFields = {
  readonly __typename?: "activity_variance_fields"
  readonly cost_cents?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "activity" */
export type ActivityVarianceOrderBy = {
  readonly cost_cents?: Maybe<OrderBy>
}

/** bookings of a realty. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type Booking = {
  readonly __typename?: "booking"
  /** An array relationship */
  readonly booking_revisions: ReadonlyArray<BookingRevision>
  /** An aggregate relationship */
  readonly booking_revisions_aggregate: BookingRevisionAggregate
  readonly end_ts: Scalars["timestamptz"]
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  /** An object relationship */
  readonly hostfully_booking_lead_version?: Maybe<HostfullyBookingLeadRevision>
  /** An object relationship */
  readonly hostfully_booking_order_version?: Maybe<HostfullyBookingOrderRevision>
  readonly hostfully_lead_id: Scalars["uuid"]
  readonly hostfully_lead_revision: Scalars["Int"]
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly invoice_bookings: ReadonlyArray<InvoiceBooking>
  /** An aggregate relationship */
  readonly invoice_bookings_aggregate: InvoiceBookingAggregate
  readonly named_fees?: Maybe<Scalars["jsonb"]>
  readonly realty_id: Scalars["uuid"]
  readonly realty_revision: Scalars["Int"]
  /** An object relationship */
  readonly realty_version?: Maybe<RealtyRevision>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly start_ts: Scalars["timestamptz"]
  readonly status?: Maybe<Scalars["String"]>
}

/** bookings of a realty. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type BookingBookingRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

/** bookings of a realty. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type BookingBookingRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

/** bookings of a realty. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type BookingInvoiceBookingsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

/** bookings of a realty. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type BookingInvoiceBookingsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

/** bookings of a realty. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type BookingNamedFeesArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "booking" */
export type BookingAggregate = {
  readonly __typename?: "booking_aggregate"
  readonly aggregate?: Maybe<BookingAggregateFields>
  readonly nodes: ReadonlyArray<Booking>
}

/** aggregate fields of "booking" */
export type BookingAggregateFields = {
  readonly __typename?: "booking_aggregate_fields"
  readonly avg?: Maybe<BookingAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<BookingMaxFields>
  readonly min?: Maybe<BookingMinFields>
  readonly stddev?: Maybe<BookingStddevFields>
  readonly stddev_pop?: Maybe<BookingStddevPopFields>
  readonly stddev_samp?: Maybe<BookingStddevSampFields>
  readonly sum?: Maybe<BookingSumFields>
  readonly var_pop?: Maybe<BookingVarPopFields>
  readonly var_samp?: Maybe<BookingVarSampFields>
  readonly variance?: Maybe<BookingVarianceFields>
}

/** aggregate fields of "booking" */
export type BookingAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<BookingSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "booking" */
export type BookingAggregateOrderBy = {
  readonly avg?: Maybe<BookingAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<BookingMaxOrderBy>
  readonly min?: Maybe<BookingMinOrderBy>
  readonly stddev?: Maybe<BookingStddevOrderBy>
  readonly stddev_pop?: Maybe<BookingStddevPopOrderBy>
  readonly stddev_samp?: Maybe<BookingStddevSampOrderBy>
  readonly sum?: Maybe<BookingSumOrderBy>
  readonly var_pop?: Maybe<BookingVarPopOrderBy>
  readonly var_samp?: Maybe<BookingVarSampOrderBy>
  readonly variance?: Maybe<BookingVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type BookingAppendInput = {
  readonly named_fees?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "booking" */
export type BookingArrRelInsertInput = {
  readonly data: ReadonlyArray<BookingInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<BookingOnConflict>
}

/** aggregate avg on columns */
export type BookingAvgFields = {
  readonly __typename?: "booking_avg_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "booking" */
export type BookingAvgOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "booking". All fields are combined with a logical 'AND'. */
export type BookingBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<BookingBoolExp>>
  readonly _not?: Maybe<BookingBoolExp>
  readonly _or?: Maybe<ReadonlyArray<BookingBoolExp>>
  readonly booking_revisions?: Maybe<BookingRevisionBoolExp>
  readonly end_ts?: Maybe<TimestamptzComparisonExp>
  readonly guest_first_name?: Maybe<StringComparisonExp>
  readonly guest_last_name?: Maybe<StringComparisonExp>
  readonly hostfully_booking_lead_version?: Maybe<HostfullyBookingLeadRevisionBoolExp>
  readonly hostfully_booking_order_version?: Maybe<HostfullyBookingOrderRevisionBoolExp>
  readonly hostfully_lead_id?: Maybe<UuidComparisonExp>
  readonly hostfully_lead_revision?: Maybe<IntComparisonExp>
  readonly hostfully_order_id?: Maybe<UuidComparisonExp>
  readonly hostfully_order_revision?: Maybe<IntComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_bookings?: Maybe<InvoiceBookingBoolExp>
  readonly named_fees?: Maybe<JsonbComparisonExp>
  readonly realty_id?: Maybe<UuidComparisonExp>
  readonly realty_revision?: Maybe<IntComparisonExp>
  readonly realty_version?: Maybe<RealtyRevisionBoolExp>
  readonly revenue_cents?: Maybe<IntComparisonExp>
  readonly start_ts?: Maybe<TimestamptzComparisonExp>
  readonly status?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "booking" */
export enum BookingConstraint {
  /** unique or primary key constraint on columns "id" */
  BookingPkey = "booking_pkey",
  /** unique or primary key constraint on columns "hostfully_lead_id", "realty_id" */
  BookingRealtyIdHostfullyLeadIdKey = "booking_realty_id_hostfully_lead_id_key",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type BookingDeleteAtPathInput = {
  readonly named_fees?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type BookingDeleteElemInput = {
  readonly named_fees?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type BookingDeleteKeyInput = {
  readonly named_fees?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "booking" */
export type BookingIncInput = {
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "booking" */
export type BookingInsertInput = {
  readonly booking_revisions?: Maybe<BookingRevisionArrRelInsertInput>
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_booking_lead_version?: Maybe<HostfullyBookingLeadRevisionObjRelInsertInput>
  readonly hostfully_booking_order_version?: Maybe<HostfullyBookingOrderRevisionObjRelInsertInput>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_bookings?: Maybe<InvoiceBookingArrRelInsertInput>
  readonly named_fees?: Maybe<Scalars["jsonb"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly realty_version?: Maybe<RealtyRevisionObjRelInsertInput>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type BookingMaxFields = {
  readonly __typename?: "booking_max_fields"
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "booking" */
export type BookingMaxOrderBy = {
  readonly end_ts?: Maybe<OrderBy>
  readonly guest_first_name?: Maybe<OrderBy>
  readonly guest_last_name?: Maybe<OrderBy>
  readonly hostfully_lead_id?: Maybe<OrderBy>
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_id?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly start_ts?: Maybe<OrderBy>
  readonly status?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type BookingMinFields = {
  readonly __typename?: "booking_min_fields"
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "booking" */
export type BookingMinOrderBy = {
  readonly end_ts?: Maybe<OrderBy>
  readonly guest_first_name?: Maybe<OrderBy>
  readonly guest_last_name?: Maybe<OrderBy>
  readonly hostfully_lead_id?: Maybe<OrderBy>
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_id?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly start_ts?: Maybe<OrderBy>
  readonly status?: Maybe<OrderBy>
}

/** response of any mutation on the table "booking" */
export type BookingMutationResponse = {
  readonly __typename?: "booking_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<Booking>
}

/** input type for inserting object relation for remote table "booking" */
export type BookingObjRelInsertInput = {
  readonly data: BookingInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<BookingOnConflict>
}

/** on_conflict condition type for table "booking" */
export type BookingOnConflict = {
  readonly constraint: BookingConstraint
  readonly update_columns?: ReadonlyArray<BookingUpdateColumn>
  readonly where?: Maybe<BookingBoolExp>
}

/** Ordering options when selecting data from "booking". */
export type BookingOrderBy = {
  readonly booking_revisions_aggregate?: Maybe<BookingRevisionAggregateOrderBy>
  readonly end_ts?: Maybe<OrderBy>
  readonly guest_first_name?: Maybe<OrderBy>
  readonly guest_last_name?: Maybe<OrderBy>
  readonly hostfully_booking_lead_version?: Maybe<HostfullyBookingLeadRevisionOrderBy>
  readonly hostfully_booking_order_version?: Maybe<HostfullyBookingOrderRevisionOrderBy>
  readonly hostfully_lead_id?: Maybe<OrderBy>
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_id?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_bookings_aggregate?: Maybe<InvoiceBookingAggregateOrderBy>
  readonly named_fees?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly realty_version?: Maybe<RealtyRevisionOrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly start_ts?: Maybe<OrderBy>
  readonly status?: Maybe<OrderBy>
}

/** primary key columns input for table: booking */
export type BookingPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type BookingPrependInput = {
  readonly named_fees?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "booking_revision" */
export type BookingRevision = {
  readonly __typename?: "booking_revision"
  /** An object relationship */
  readonly booking: Booking
  readonly end_ts: Scalars["timestamptz"]
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  /** An object relationship */
  readonly hostfully_booking_lead_version?: Maybe<HostfullyBookingLeadRevision>
  /** An object relationship */
  readonly hostfully_booking_order_version?: Maybe<HostfullyBookingOrderRevision>
  readonly hostfully_lead_id: Scalars["uuid"]
  readonly hostfully_lead_revision: Scalars["Int"]
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id: Scalars["uuid"]
  readonly named_fees?: Maybe<Scalars["jsonb"]>
  readonly realty_id: Scalars["uuid"]
  readonly realty_revision: Scalars["Int"]
  /** An object relationship */
  readonly realty_version?: Maybe<RealtyRevision>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
  readonly start_ts: Scalars["timestamptz"]
  readonly status?: Maybe<Scalars["String"]>
}

/** columns and relationships of "booking_revision" */
export type BookingRevisionNamedFeesArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "booking_revision" */
export type BookingRevisionAggregate = {
  readonly __typename?: "booking_revision_aggregate"
  readonly aggregate?: Maybe<BookingRevisionAggregateFields>
  readonly nodes: ReadonlyArray<BookingRevision>
}

/** aggregate fields of "booking_revision" */
export type BookingRevisionAggregateFields = {
  readonly __typename?: "booking_revision_aggregate_fields"
  readonly avg?: Maybe<BookingRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<BookingRevisionMaxFields>
  readonly min?: Maybe<BookingRevisionMinFields>
  readonly stddev?: Maybe<BookingRevisionStddevFields>
  readonly stddev_pop?: Maybe<BookingRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<BookingRevisionStddevSampFields>
  readonly sum?: Maybe<BookingRevisionSumFields>
  readonly var_pop?: Maybe<BookingRevisionVarPopFields>
  readonly var_samp?: Maybe<BookingRevisionVarSampFields>
  readonly variance?: Maybe<BookingRevisionVarianceFields>
}

/** aggregate fields of "booking_revision" */
export type BookingRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "booking_revision" */
export type BookingRevisionAggregateOrderBy = {
  readonly avg?: Maybe<BookingRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<BookingRevisionMaxOrderBy>
  readonly min?: Maybe<BookingRevisionMinOrderBy>
  readonly stddev?: Maybe<BookingRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<BookingRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<BookingRevisionStddevSampOrderBy>
  readonly sum?: Maybe<BookingRevisionSumOrderBy>
  readonly var_pop?: Maybe<BookingRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<BookingRevisionVarSampOrderBy>
  readonly variance?: Maybe<BookingRevisionVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type BookingRevisionAppendInput = {
  readonly named_fees?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "booking_revision" */
export type BookingRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<BookingRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<BookingRevisionOnConflict>
}

/** aggregate avg on columns */
export type BookingRevisionAvgFields = {
  readonly __typename?: "booking_revision_avg_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "booking_revision" */
export type BookingRevisionAvgOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "booking_revision". All fields are combined with a logical 'AND'. */
export type BookingRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<BookingRevisionBoolExp>>
  readonly _not?: Maybe<BookingRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<BookingRevisionBoolExp>>
  readonly booking?: Maybe<BookingBoolExp>
  readonly end_ts?: Maybe<TimestamptzComparisonExp>
  readonly guest_first_name?: Maybe<StringComparisonExp>
  readonly guest_last_name?: Maybe<StringComparisonExp>
  readonly hostfully_booking_lead_version?: Maybe<HostfullyBookingLeadRevisionBoolExp>
  readonly hostfully_booking_order_version?: Maybe<HostfullyBookingOrderRevisionBoolExp>
  readonly hostfully_lead_id?: Maybe<UuidComparisonExp>
  readonly hostfully_lead_revision?: Maybe<IntComparisonExp>
  readonly hostfully_order_id?: Maybe<UuidComparisonExp>
  readonly hostfully_order_revision?: Maybe<IntComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly named_fees?: Maybe<JsonbComparisonExp>
  readonly realty_id?: Maybe<UuidComparisonExp>
  readonly realty_revision?: Maybe<IntComparisonExp>
  readonly realty_version?: Maybe<RealtyRevisionBoolExp>
  readonly revenue_cents?: Maybe<IntComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
  readonly start_ts?: Maybe<TimestamptzComparisonExp>
  readonly status?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "booking_revision" */
export enum BookingRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  BookingRevisionPkey = "booking_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type BookingRevisionDeleteAtPathInput = {
  readonly named_fees?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type BookingRevisionDeleteElemInput = {
  readonly named_fees?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type BookingRevisionDeleteKeyInput = {
  readonly named_fees?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "booking_revision" */
export type BookingRevisionIncInput = {
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "booking_revision" */
export type BookingRevisionInsertInput = {
  readonly booking?: Maybe<BookingObjRelInsertInput>
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_booking_lead_version?: Maybe<HostfullyBookingLeadRevisionObjRelInsertInput>
  readonly hostfully_booking_order_version?: Maybe<HostfullyBookingOrderRevisionObjRelInsertInput>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly named_fees?: Maybe<Scalars["jsonb"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly realty_version?: Maybe<RealtyRevisionObjRelInsertInput>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type BookingRevisionMaxFields = {
  readonly __typename?: "booking_revision_max_fields"
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "booking_revision" */
export type BookingRevisionMaxOrderBy = {
  readonly end_ts?: Maybe<OrderBy>
  readonly guest_first_name?: Maybe<OrderBy>
  readonly guest_last_name?: Maybe<OrderBy>
  readonly hostfully_lead_id?: Maybe<OrderBy>
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_id?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly start_ts?: Maybe<OrderBy>
  readonly status?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type BookingRevisionMinFields = {
  readonly __typename?: "booking_revision_min_fields"
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "booking_revision" */
export type BookingRevisionMinOrderBy = {
  readonly end_ts?: Maybe<OrderBy>
  readonly guest_first_name?: Maybe<OrderBy>
  readonly guest_last_name?: Maybe<OrderBy>
  readonly hostfully_lead_id?: Maybe<OrderBy>
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_id?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly start_ts?: Maybe<OrderBy>
  readonly status?: Maybe<OrderBy>
}

/** response of any mutation on the table "booking_revision" */
export type BookingRevisionMutationResponse = {
  readonly __typename?: "booking_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<BookingRevision>
}

/** input type for inserting object relation for remote table "booking_revision" */
export type BookingRevisionObjRelInsertInput = {
  readonly data: BookingRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<BookingRevisionOnConflict>
}

/** on_conflict condition type for table "booking_revision" */
export type BookingRevisionOnConflict = {
  readonly constraint: BookingRevisionConstraint
  readonly update_columns?: ReadonlyArray<BookingRevisionUpdateColumn>
  readonly where?: Maybe<BookingRevisionBoolExp>
}

/** Ordering options when selecting data from "booking_revision". */
export type BookingRevisionOrderBy = {
  readonly booking?: Maybe<BookingOrderBy>
  readonly end_ts?: Maybe<OrderBy>
  readonly guest_first_name?: Maybe<OrderBy>
  readonly guest_last_name?: Maybe<OrderBy>
  readonly hostfully_booking_lead_version?: Maybe<HostfullyBookingLeadRevisionOrderBy>
  readonly hostfully_booking_order_version?: Maybe<HostfullyBookingOrderRevisionOrderBy>
  readonly hostfully_lead_id?: Maybe<OrderBy>
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_id?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly named_fees?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly realty_version?: Maybe<RealtyRevisionOrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly start_ts?: Maybe<OrderBy>
  readonly status?: Maybe<OrderBy>
}

/** primary key columns input for table: booking_revision */
export type BookingRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type BookingRevisionPrependInput = {
  readonly named_fees?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "booking_revision" */
export enum BookingRevisionSelectColumn {
  /** column name */
  EndTs = "end_ts",
  /** column name */
  GuestFirstName = "guest_first_name",
  /** column name */
  GuestLastName = "guest_last_name",
  /** column name */
  HostfullyLeadId = "hostfully_lead_id",
  /** column name */
  HostfullyLeadRevision = "hostfully_lead_revision",
  /** column name */
  HostfullyOrderId = "hostfully_order_id",
  /** column name */
  HostfullyOrderRevision = "hostfully_order_revision",
  /** column name */
  Id = "id",
  /** column name */
  NamedFees = "named_fees",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  RealtyRevision = "realty_revision",
  /** column name */
  RevenueCents = "revenue_cents",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  StartTs = "start_ts",
  /** column name */
  Status = "status",
}

/** input type for updating data in table "booking_revision" */
export type BookingRevisionSetInput = {
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly named_fees?: Maybe<Scalars["jsonb"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type BookingRevisionStddevFields = {
  readonly __typename?: "booking_revision_stddev_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "booking_revision" */
export type BookingRevisionStddevOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type BookingRevisionStddevPopFields = {
  readonly __typename?: "booking_revision_stddev_pop_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "booking_revision" */
export type BookingRevisionStddevPopOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type BookingRevisionStddevSampFields = {
  readonly __typename?: "booking_revision_stddev_samp_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "booking_revision" */
export type BookingRevisionStddevSampOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "booking_revision" */
export type BookingRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: BookingRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type BookingRevisionStreamCursorValueInput = {
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly named_fees?: Maybe<Scalars["jsonb"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type BookingRevisionSumFields = {
  readonly __typename?: "booking_revision_sum_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "booking_revision" */
export type BookingRevisionSumOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** update columns of table "booking_revision" */
export enum BookingRevisionUpdateColumn {
  /** column name */
  EndTs = "end_ts",
  /** column name */
  GuestFirstName = "guest_first_name",
  /** column name */
  GuestLastName = "guest_last_name",
  /** column name */
  HostfullyLeadId = "hostfully_lead_id",
  /** column name */
  HostfullyLeadRevision = "hostfully_lead_revision",
  /** column name */
  HostfullyOrderId = "hostfully_order_id",
  /** column name */
  HostfullyOrderRevision = "hostfully_order_revision",
  /** column name */
  Id = "id",
  /** column name */
  NamedFees = "named_fees",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  RealtyRevision = "realty_revision",
  /** column name */
  RevenueCents = "revenue_cents",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  StartTs = "start_ts",
  /** column name */
  Status = "status",
}

export type BookingRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<BookingRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<BookingRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<BookingRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<BookingRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<BookingRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<BookingRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<BookingRevisionSetInput>
  readonly where: BookingRevisionBoolExp
}

/** aggregate var_pop on columns */
export type BookingRevisionVarPopFields = {
  readonly __typename?: "booking_revision_var_pop_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "booking_revision" */
export type BookingRevisionVarPopOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type BookingRevisionVarSampFields = {
  readonly __typename?: "booking_revision_var_samp_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "booking_revision" */
export type BookingRevisionVarSampOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type BookingRevisionVarianceFields = {
  readonly __typename?: "booking_revision_variance_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "booking_revision" */
export type BookingRevisionVarianceOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** select columns of table "booking" */
export enum BookingSelectColumn {
  /** column name */
  EndTs = "end_ts",
  /** column name */
  GuestFirstName = "guest_first_name",
  /** column name */
  GuestLastName = "guest_last_name",
  /** column name */
  HostfullyLeadId = "hostfully_lead_id",
  /** column name */
  HostfullyLeadRevision = "hostfully_lead_revision",
  /** column name */
  HostfullyOrderId = "hostfully_order_id",
  /** column name */
  HostfullyOrderRevision = "hostfully_order_revision",
  /** column name */
  Id = "id",
  /** column name */
  NamedFees = "named_fees",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  RealtyRevision = "realty_revision",
  /** column name */
  RevenueCents = "revenue_cents",
  /** column name */
  StartTs = "start_ts",
  /** column name */
  Status = "status",
}

/** input type for updating data in table "booking" */
export type BookingSetInput = {
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly named_fees?: Maybe<Scalars["jsonb"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type BookingStddevFields = {
  readonly __typename?: "booking_stddev_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "booking" */
export type BookingStddevOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type BookingStddevPopFields = {
  readonly __typename?: "booking_stddev_pop_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "booking" */
export type BookingStddevPopOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type BookingStddevSampFields = {
  readonly __typename?: "booking_stddev_samp_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "booking" */
export type BookingStddevSampOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
}

/** Streaming cursor of the table "booking" */
export type BookingStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: BookingStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type BookingStreamCursorValueInput = {
  readonly end_ts?: Maybe<Scalars["timestamptz"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly named_fees?: Maybe<Scalars["jsonb"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
  readonly start_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type BookingSumFields = {
  readonly __typename?: "booking_sum_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Int"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Int"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revenue_cents?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "booking" */
export type BookingSumOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
}

/** update columns of table "booking" */
export enum BookingUpdateColumn {
  /** column name */
  EndTs = "end_ts",
  /** column name */
  GuestFirstName = "guest_first_name",
  /** column name */
  GuestLastName = "guest_last_name",
  /** column name */
  HostfullyLeadId = "hostfully_lead_id",
  /** column name */
  HostfullyLeadRevision = "hostfully_lead_revision",
  /** column name */
  HostfullyOrderId = "hostfully_order_id",
  /** column name */
  HostfullyOrderRevision = "hostfully_order_revision",
  /** column name */
  Id = "id",
  /** column name */
  NamedFees = "named_fees",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  RealtyRevision = "realty_revision",
  /** column name */
  RevenueCents = "revenue_cents",
  /** column name */
  StartTs = "start_ts",
  /** column name */
  Status = "status",
}

export type BookingUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<BookingAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<BookingDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<BookingDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<BookingDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<BookingIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<BookingPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<BookingSetInput>
  readonly where: BookingBoolExp
}

/** formulas for booking valuation, which can be applied to any number of bookings. I'm envisioning this table as append-only but I've included a _revision table in case I'm wrong. */
export type BookingValuation = {
  readonly __typename?: "booking_valuation"
  /** An array relationship */
  readonly booking_valuation_revisions: ReadonlyArray<BookingValuationRevision>
  /** An aggregate relationship */
  readonly booking_valuation_revisions_aggregate: BookingValuationRevisionAggregate
  /** [probably obsolete] all the fields used by this valuation's formulas. It is up to the app to decide how to encode field names sensibly. For example, it might be 'order.cleaningFeeAmount' for simple JSON properties and 'order.orderFees[name="Airbnb Host Service Fee"]' for an array-contained field. */
  readonly field_names: Scalars["_text"]
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly invoice_bookings: ReadonlyArray<InvoiceBooking>
  /** An aggregate relationship */
  readonly invoice_bookings_aggregate: InvoiceBookingAggregate
  /** When true, indicates that all of this booking valuation's fields should be completely ignored and the default booking valuation's fields should be used instead. This happens when a user first edits a booking (causing a custom valuation to be created) and then decides to reset their changes. For ease of front-end implementation we let the valuation that was reset continue to exist, but if for example the Kooptian changes the valuation for the client (or for the invoice), those changes should be applied to this valuation. Logically, at least. */
  readonly isPlaceholder: Scalars["Boolean"]
  readonly is_default: Scalars["Boolean"]
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptian_id: Scalars["uuid"]
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas: Scalars["jsonb"]
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula: Scalars["jsonb"]
  readonly vendor: Scalars["String"]
}

/** formulas for booking valuation, which can be applied to any number of bookings. I'm envisioning this table as append-only but I've included a _revision table in case I'm wrong. */
export type BookingValuationBookingValuationRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationRevisionOrderBy>>
  where?: Maybe<BookingValuationRevisionBoolExp>
}

/** formulas for booking valuation, which can be applied to any number of bookings. I'm envisioning this table as append-only but I've included a _revision table in case I'm wrong. */
export type BookingValuationBookingValuationRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationRevisionOrderBy>>
  where?: Maybe<BookingValuationRevisionBoolExp>
}

/** formulas for booking valuation, which can be applied to any number of bookings. I'm envisioning this table as append-only but I've included a _revision table in case I'm wrong. */
export type BookingValuationInvoiceBookingsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

/** formulas for booking valuation, which can be applied to any number of bookings. I'm envisioning this table as append-only but I've included a _revision table in case I'm wrong. */
export type BookingValuationInvoiceBookingsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

/** formulas for booking valuation, which can be applied to any number of bookings. I'm envisioning this table as append-only but I've included a _revision table in case I'm wrong. */
export type BookingValuationNamedFeeFormulasArgs = {
  path?: Maybe<Scalars["String"]>
}

/** formulas for booking valuation, which can be applied to any number of bookings. I'm envisioning this table as append-only but I've included a _revision table in case I'm wrong. */
export type BookingValuationNetIncomeFormulaArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "booking_valuation" */
export type BookingValuationAggregate = {
  readonly __typename?: "booking_valuation_aggregate"
  readonly aggregate?: Maybe<BookingValuationAggregateFields>
  readonly nodes: ReadonlyArray<BookingValuation>
}

/** aggregate fields of "booking_valuation" */
export type BookingValuationAggregateFields = {
  readonly __typename?: "booking_valuation_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<BookingValuationMaxFields>
  readonly min?: Maybe<BookingValuationMinFields>
}

/** aggregate fields of "booking_valuation" */
export type BookingValuationAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<BookingValuationSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "booking_valuation" */
export type BookingValuationAggregateOrderBy = {
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<BookingValuationMaxOrderBy>
  readonly min?: Maybe<BookingValuationMinOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type BookingValuationAppendInput = {
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "booking_valuation" */
export type BookingValuationArrRelInsertInput = {
  readonly data: ReadonlyArray<BookingValuationInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<BookingValuationOnConflict>
}

/** Boolean expression to filter rows from the table "booking_valuation". All fields are combined with a logical 'AND'. */
export type BookingValuationBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<BookingValuationBoolExp>>
  readonly _not?: Maybe<BookingValuationBoolExp>
  readonly _or?: Maybe<ReadonlyArray<BookingValuationBoolExp>>
  readonly booking_valuation_revisions?: Maybe<BookingValuationRevisionBoolExp>
  readonly field_names?: Maybe<TextComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_bookings?: Maybe<InvoiceBookingBoolExp>
  readonly isPlaceholder?: Maybe<BooleanComparisonExp>
  readonly is_default?: Maybe<BooleanComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly named_fee_formulas?: Maybe<JsonbComparisonExp>
  readonly net_income_formula?: Maybe<JsonbComparisonExp>
  readonly vendor?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "booking_valuation" */
export enum BookingValuationConstraint {
  /** unique or primary key constraint on columns "is_default", "kooptian_id" */
  BookingValuationKooptianIdIsDefaultIdx = "booking_valuation_kooptian_id_is_default_idx",
  /** unique or primary key constraint on columns "id" */
  BookingValuationPkey = "booking_valuation_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type BookingValuationDeleteAtPathInput = {
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas?: Maybe<ReadonlyArray<Scalars["String"]>>
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type BookingValuationDeleteElemInput = {
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas?: Maybe<Scalars["Int"]>
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type BookingValuationDeleteKeyInput = {
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas?: Maybe<Scalars["String"]>
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula?: Maybe<Scalars["String"]>
}

/** input type for inserting data into table "booking_valuation" */
export type BookingValuationInsertInput = {
  readonly booking_valuation_revisions?: Maybe<BookingValuationRevisionArrRelInsertInput>
  /** [probably obsolete] all the fields used by this valuation's formulas. It is up to the app to decide how to encode field names sensibly. For example, it might be 'order.cleaningFeeAmount' for simple JSON properties and 'order.orderFees[name="Airbnb Host Service Fee"]' for an array-contained field. */
  readonly field_names?: Maybe<Scalars["_text"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_bookings?: Maybe<InvoiceBookingArrRelInsertInput>
  /** When true, indicates that all of this booking valuation's fields should be completely ignored and the default booking valuation's fields should be used instead. This happens when a user first edits a booking (causing a custom valuation to be created) and then decides to reset their changes. For ease of front-end implementation we let the valuation that was reset continue to exist, but if for example the Kooptian changes the valuation for the client (or for the invoice), those changes should be applied to this valuation. Logically, at least. */
  readonly isPlaceholder?: Maybe<Scalars["Boolean"]>
  readonly is_default?: Maybe<Scalars["Boolean"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type BookingValuationMaxFields = {
  readonly __typename?: "booking_valuation_max_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "booking_valuation" */
export type BookingValuationMaxOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type BookingValuationMinFields = {
  readonly __typename?: "booking_valuation_min_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "booking_valuation" */
export type BookingValuationMinOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
}

/** response of any mutation on the table "booking_valuation" */
export type BookingValuationMutationResponse = {
  readonly __typename?: "booking_valuation_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<BookingValuation>
}

/** input type for inserting object relation for remote table "booking_valuation" */
export type BookingValuationObjRelInsertInput = {
  readonly data: BookingValuationInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<BookingValuationOnConflict>
}

/** on_conflict condition type for table "booking_valuation" */
export type BookingValuationOnConflict = {
  readonly constraint: BookingValuationConstraint
  readonly update_columns?: ReadonlyArray<BookingValuationUpdateColumn>
  readonly where?: Maybe<BookingValuationBoolExp>
}

/** Ordering options when selecting data from "booking_valuation". */
export type BookingValuationOrderBy = {
  readonly booking_valuation_revisions_aggregate?: Maybe<BookingValuationRevisionAggregateOrderBy>
  readonly field_names?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_bookings_aggregate?: Maybe<InvoiceBookingAggregateOrderBy>
  readonly isPlaceholder?: Maybe<OrderBy>
  readonly is_default?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly named_fee_formulas?: Maybe<OrderBy>
  readonly net_income_formula?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
}

/** primary key columns input for table: booking_valuation */
export type BookingValuationPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type BookingValuationPrependInput = {
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "booking_valuation_revision" */
export type BookingValuationRevision = {
  readonly __typename?: "booking_valuation_revision"
  /** An object relationship */
  readonly booking_valuation: BookingValuation
  readonly field_names: Scalars["_text"]
  readonly id: Scalars["uuid"]
  readonly isPlaceholder: Scalars["Boolean"]
  readonly is_default: Scalars["Boolean"]
  /** An object relationship */
  readonly kooptian?: Maybe<Kooptian>
  readonly kooptian_id: Scalars["uuid"]
  readonly named_fee_formulas: Scalars["jsonb"]
  readonly net_income_formula: Scalars["jsonb"]
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
  readonly vendor: Scalars["String"]
}

/** columns and relationships of "booking_valuation_revision" */
export type BookingValuationRevisionNamedFeeFormulasArgs = {
  path?: Maybe<Scalars["String"]>
}

/** columns and relationships of "booking_valuation_revision" */
export type BookingValuationRevisionNetIncomeFormulaArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "booking_valuation_revision" */
export type BookingValuationRevisionAggregate = {
  readonly __typename?: "booking_valuation_revision_aggregate"
  readonly aggregate?: Maybe<BookingValuationRevisionAggregateFields>
  readonly nodes: ReadonlyArray<BookingValuationRevision>
}

/** aggregate fields of "booking_valuation_revision" */
export type BookingValuationRevisionAggregateFields = {
  readonly __typename?: "booking_valuation_revision_aggregate_fields"
  readonly avg?: Maybe<BookingValuationRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<BookingValuationRevisionMaxFields>
  readonly min?: Maybe<BookingValuationRevisionMinFields>
  readonly stddev?: Maybe<BookingValuationRevisionStddevFields>
  readonly stddev_pop?: Maybe<BookingValuationRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<BookingValuationRevisionStddevSampFields>
  readonly sum?: Maybe<BookingValuationRevisionSumFields>
  readonly var_pop?: Maybe<BookingValuationRevisionVarPopFields>
  readonly var_samp?: Maybe<BookingValuationRevisionVarSampFields>
  readonly variance?: Maybe<BookingValuationRevisionVarianceFields>
}

/** aggregate fields of "booking_valuation_revision" */
export type BookingValuationRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<BookingValuationRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "booking_valuation_revision" */
export type BookingValuationRevisionAggregateOrderBy = {
  readonly avg?: Maybe<BookingValuationRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<BookingValuationRevisionMaxOrderBy>
  readonly min?: Maybe<BookingValuationRevisionMinOrderBy>
  readonly stddev?: Maybe<BookingValuationRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<BookingValuationRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<BookingValuationRevisionStddevSampOrderBy>
  readonly sum?: Maybe<BookingValuationRevisionSumOrderBy>
  readonly var_pop?: Maybe<BookingValuationRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<BookingValuationRevisionVarSampOrderBy>
  readonly variance?: Maybe<BookingValuationRevisionVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type BookingValuationRevisionAppendInput = {
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "booking_valuation_revision" */
export type BookingValuationRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<BookingValuationRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<BookingValuationRevisionOnConflict>
}

/** aggregate avg on columns */
export type BookingValuationRevisionAvgFields = {
  readonly __typename?: "booking_valuation_revision_avg_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionAvgOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "booking_valuation_revision". All fields are combined with a logical 'AND'. */
export type BookingValuationRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<BookingValuationRevisionBoolExp>>
  readonly _not?: Maybe<BookingValuationRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<BookingValuationRevisionBoolExp>>
  readonly booking_valuation?: Maybe<BookingValuationBoolExp>
  readonly field_names?: Maybe<TextComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly isPlaceholder?: Maybe<BooleanComparisonExp>
  readonly is_default?: Maybe<BooleanComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly named_fee_formulas?: Maybe<JsonbComparisonExp>
  readonly net_income_formula?: Maybe<JsonbComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
  readonly vendor?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "booking_valuation_revision" */
export enum BookingValuationRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  BookingValuationRevisionPkey = "booking_valuation_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type BookingValuationRevisionDeleteAtPathInput = {
  readonly named_fee_formulas?: Maybe<ReadonlyArray<Scalars["String"]>>
  readonly net_income_formula?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type BookingValuationRevisionDeleteElemInput = {
  readonly named_fee_formulas?: Maybe<Scalars["Int"]>
  readonly net_income_formula?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type BookingValuationRevisionDeleteKeyInput = {
  readonly named_fee_formulas?: Maybe<Scalars["String"]>
  readonly net_income_formula?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "booking_valuation_revision" */
export type BookingValuationRevisionIncInput = {
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "booking_valuation_revision" */
export type BookingValuationRevisionInsertInput = {
  readonly booking_valuation?: Maybe<BookingValuationObjRelInsertInput>
  readonly field_names?: Maybe<Scalars["_text"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly isPlaceholder?: Maybe<Scalars["Boolean"]>
  readonly is_default?: Maybe<Scalars["Boolean"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type BookingValuationRevisionMaxFields = {
  readonly __typename?: "booking_valuation_revision_max_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionMaxOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type BookingValuationRevisionMinFields = {
  readonly __typename?: "booking_valuation_revision_min_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionMinOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
}

/** response of any mutation on the table "booking_valuation_revision" */
export type BookingValuationRevisionMutationResponse = {
  readonly __typename?: "booking_valuation_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<BookingValuationRevision>
}

/** input type for inserting object relation for remote table "booking_valuation_revision" */
export type BookingValuationRevisionObjRelInsertInput = {
  readonly data: BookingValuationRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<BookingValuationRevisionOnConflict>
}

/** on_conflict condition type for table "booking_valuation_revision" */
export type BookingValuationRevisionOnConflict = {
  readonly constraint: BookingValuationRevisionConstraint
  readonly update_columns?: ReadonlyArray<BookingValuationRevisionUpdateColumn>
  readonly where?: Maybe<BookingValuationRevisionBoolExp>
}

/** Ordering options when selecting data from "booking_valuation_revision". */
export type BookingValuationRevisionOrderBy = {
  readonly booking_valuation?: Maybe<BookingValuationOrderBy>
  readonly field_names?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly isPlaceholder?: Maybe<OrderBy>
  readonly is_default?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly named_fee_formulas?: Maybe<OrderBy>
  readonly net_income_formula?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
}

/** primary key columns input for table: booking_valuation_revision */
export type BookingValuationRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type BookingValuationRevisionPrependInput = {
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "booking_valuation_revision" */
export enum BookingValuationRevisionSelectColumn {
  /** column name */
  FieldNames = "field_names",
  /** column name */
  Id = "id",
  /** column name */
  IsPlaceholder = "isPlaceholder",
  /** column name */
  IsDefault = "is_default",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  NamedFeeFormulas = "named_fee_formulas",
  /** column name */
  NetIncomeFormula = "net_income_formula",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  Vendor = "vendor",
}

/** input type for updating data in table "booking_valuation_revision" */
export type BookingValuationRevisionSetInput = {
  readonly field_names?: Maybe<Scalars["_text"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly isPlaceholder?: Maybe<Scalars["Boolean"]>
  readonly is_default?: Maybe<Scalars["Boolean"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type BookingValuationRevisionStddevFields = {
  readonly __typename?: "booking_valuation_revision_stddev_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionStddevOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type BookingValuationRevisionStddevPopFields = {
  readonly __typename?: "booking_valuation_revision_stddev_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionStddevPopOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type BookingValuationRevisionStddevSampFields = {
  readonly __typename?: "booking_valuation_revision_stddev_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionStddevSampOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "booking_valuation_revision" */
export type BookingValuationRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: BookingValuationRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type BookingValuationRevisionStreamCursorValueInput = {
  readonly field_names?: Maybe<Scalars["_text"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly isPlaceholder?: Maybe<Scalars["Boolean"]>
  readonly is_default?: Maybe<Scalars["Boolean"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type BookingValuationRevisionSumFields = {
  readonly __typename?: "booking_valuation_revision_sum_fields"
  readonly revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionSumOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** update columns of table "booking_valuation_revision" */
export enum BookingValuationRevisionUpdateColumn {
  /** column name */
  FieldNames = "field_names",
  /** column name */
  Id = "id",
  /** column name */
  IsPlaceholder = "isPlaceholder",
  /** column name */
  IsDefault = "is_default",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  NamedFeeFormulas = "named_fee_formulas",
  /** column name */
  NetIncomeFormula = "net_income_formula",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  Vendor = "vendor",
}

export type BookingValuationRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<BookingValuationRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<BookingValuationRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<BookingValuationRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<BookingValuationRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<BookingValuationRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<BookingValuationRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<BookingValuationRevisionSetInput>
  readonly where: BookingValuationRevisionBoolExp
}

/** aggregate var_pop on columns */
export type BookingValuationRevisionVarPopFields = {
  readonly __typename?: "booking_valuation_revision_var_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionVarPopOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type BookingValuationRevisionVarSampFields = {
  readonly __typename?: "booking_valuation_revision_var_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionVarSampOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type BookingValuationRevisionVarianceFields = {
  readonly __typename?: "booking_valuation_revision_variance_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "booking_valuation_revision" */
export type BookingValuationRevisionVarianceOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** select columns of table "booking_valuation" */
export enum BookingValuationSelectColumn {
  /** column name */
  FieldNames = "field_names",
  /** column name */
  Id = "id",
  /** column name */
  IsPlaceholder = "isPlaceholder",
  /** column name */
  IsDefault = "is_default",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  NamedFeeFormulas = "named_fee_formulas",
  /** column name */
  NetIncomeFormula = "net_income_formula",
  /** column name */
  Vendor = "vendor",
}

/** input type for updating data in table "booking_valuation" */
export type BookingValuationSetInput = {
  /** [probably obsolete] all the fields used by this valuation's formulas. It is up to the app to decide how to encode field names sensibly. For example, it might be 'order.cleaningFeeAmount' for simple JSON properties and 'order.orderFees[name="Airbnb Host Service Fee"]' for an array-contained field. */
  readonly field_names?: Maybe<Scalars["_text"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** When true, indicates that all of this booking valuation's fields should be completely ignored and the default booking valuation's fields should be used instead. This happens when a user first edits a booking (causing a custom valuation to be created) and then decides to reset their changes. For ease of front-end implementation we let the valuation that was reset continue to exist, but if for example the Kooptian changes the valuation for the client (or for the invoice), those changes should be applied to this valuation. Logically, at least. */
  readonly isPlaceholder?: Maybe<Scalars["Boolean"]>
  readonly is_default?: Maybe<Scalars["Boolean"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** Streaming cursor of the table "booking_valuation" */
export type BookingValuationStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: BookingValuationStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type BookingValuationStreamCursorValueInput = {
  /** [probably obsolete] all the fields used by this valuation's formulas. It is up to the app to decide how to encode field names sensibly. For example, it might be 'order.cleaningFeeAmount' for simple JSON properties and 'order.orderFees[name="Airbnb Host Service Fee"]' for an array-contained field. */
  readonly field_names?: Maybe<Scalars["_text"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** When true, indicates that all of this booking valuation's fields should be completely ignored and the default booking valuation's fields should be used instead. This happens when a user first edits a booking (causing a custom valuation to be created) and then decides to reset their changes. For ease of front-end implementation we let the valuation that was reset continue to exist, but if for example the Kooptian changes the valuation for the client (or for the invoice), those changes should be applied to this valuation. Logically, at least. */
  readonly isPlaceholder?: Maybe<Scalars["Boolean"]>
  readonly is_default?: Maybe<Scalars["Boolean"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** a collection of named formulas for the fees, which may be displayed as line items */
  readonly named_fee_formulas?: Maybe<Scalars["jsonb"]>
  /** the complete formula for calculating net income, meaning both revenue and fees */
  readonly net_income_formula?: Maybe<Scalars["jsonb"]>
  readonly vendor?: Maybe<Scalars["String"]>
}

/** update columns of table "booking_valuation" */
export enum BookingValuationUpdateColumn {
  /** column name */
  FieldNames = "field_names",
  /** column name */
  Id = "id",
  /** column name */
  IsPlaceholder = "isPlaceholder",
  /** column name */
  IsDefault = "is_default",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  NamedFeeFormulas = "named_fee_formulas",
  /** column name */
  NetIncomeFormula = "net_income_formula",
  /** column name */
  Vendor = "vendor",
}

export type BookingValuationUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<BookingValuationAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<BookingValuationDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<BookingValuationDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<BookingValuationDeleteKeyInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<BookingValuationPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<BookingValuationSetInput>
  readonly where: BookingValuationBoolExp
}

/** aggregate var_pop on columns */
export type BookingVarPopFields = {
  readonly __typename?: "booking_var_pop_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "booking" */
export type BookingVarPopOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type BookingVarSampFields = {
  readonly __typename?: "booking_var_samp_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "booking" */
export type BookingVarSampOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type BookingVarianceFields = {
  readonly __typename?: "booking_variance_fields"
  readonly hostfully_lead_revision?: Maybe<Scalars["Float"]>
  readonly hostfully_order_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revenue_cents?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "booking" */
export type BookingVarianceOrderBy = {
  readonly hostfully_lead_revision?: Maybe<OrderBy>
  readonly hostfully_order_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revenue_cents?: Maybe<OrderBy>
}

/** clients of a Kooptian */
export type Client = {
  readonly __typename?: "client"
  /** An array relationship */
  readonly activities: ReadonlyArray<Activity>
  /** An aggregate relationship */
  readonly activities_aggregate: ActivityAggregate
  /** An object relationship */
  readonly booking_valuation_version?: Maybe<BookingValuationRevision>
  /** An array relationship */
  readonly client_revisions: ReadonlyArray<ClientRevision>
  /** An aggregate relationship */
  readonly client_revisions_aggregate: ClientRevisionAggregate
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email: Scalars["String"]
  readonly first_name: Scalars["String"]
  /** An object relationship */
  readonly hostfully_client: HostfullyClient
  /** We should also have hostfully_revision here but it may not be necessary just yet. */
  readonly hostfully_id: Scalars["uuid"]
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly invoices: ReadonlyArray<Invoice>
  /** An aggregate relationship */
  readonly invoices_aggregate: InvoiceAggregate
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptian_id: Scalars["uuid"]
  readonly last_name: Scalars["String"]
  readonly mailing_address: Scalars["String"]
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number: Scalars["String"]
  readonly prefs?: Maybe<Scalars["jsonb"]>
  /** An array relationship */
  readonly realties: ReadonlyArray<Realty>
  /** An array relationship */
  readonly realtiesByCustomClientId: ReadonlyArray<Realty>
  /** An aggregate relationship */
  readonly realtiesByCustomClientId_aggregate: RealtyAggregate
  /** An aggregate relationship */
  readonly realties_aggregate: RealtyAggregate
}

/** clients of a Kooptian */
export type ClientActivitiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

/** clients of a Kooptian */
export type ClientActivitiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

/** clients of a Kooptian */
export type ClientClientRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientRevisionOrderBy>>
  where?: Maybe<ClientRevisionBoolExp>
}

/** clients of a Kooptian */
export type ClientClientRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientRevisionOrderBy>>
  where?: Maybe<ClientRevisionBoolExp>
}

/** clients of a Kooptian */
export type ClientInvoicesArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

/** clients of a Kooptian */
export type ClientInvoicesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

/** clients of a Kooptian */
export type ClientPrefsArgs = {
  path?: Maybe<Scalars["String"]>
}

/** clients of a Kooptian */
export type ClientRealtiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

/** clients of a Kooptian */
export type ClientRealtiesByCustomClientIdArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

/** clients of a Kooptian */
export type ClientRealtiesByCustomClientIdAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

/** clients of a Kooptian */
export type ClientRealtiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

/** aggregated selection of "client" */
export type ClientAggregate = {
  readonly __typename?: "client_aggregate"
  readonly aggregate?: Maybe<ClientAggregateFields>
  readonly nodes: ReadonlyArray<Client>
}

/** aggregate fields of "client" */
export type ClientAggregateFields = {
  readonly __typename?: "client_aggregate_fields"
  readonly avg?: Maybe<ClientAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<ClientMaxFields>
  readonly min?: Maybe<ClientMinFields>
  readonly stddev?: Maybe<ClientStddevFields>
  readonly stddev_pop?: Maybe<ClientStddevPopFields>
  readonly stddev_samp?: Maybe<ClientStddevSampFields>
  readonly sum?: Maybe<ClientSumFields>
  readonly var_pop?: Maybe<ClientVarPopFields>
  readonly var_samp?: Maybe<ClientVarSampFields>
  readonly variance?: Maybe<ClientVarianceFields>
}

/** aggregate fields of "client" */
export type ClientAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<ClientSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "client" */
export type ClientAggregateOrderBy = {
  readonly avg?: Maybe<ClientAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<ClientMaxOrderBy>
  readonly min?: Maybe<ClientMinOrderBy>
  readonly stddev?: Maybe<ClientStddevOrderBy>
  readonly stddev_pop?: Maybe<ClientStddevPopOrderBy>
  readonly stddev_samp?: Maybe<ClientStddevSampOrderBy>
  readonly sum?: Maybe<ClientSumOrderBy>
  readonly var_pop?: Maybe<ClientVarPopOrderBy>
  readonly var_samp?: Maybe<ClientVarSampOrderBy>
  readonly variance?: Maybe<ClientVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type ClientAppendInput = {
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "client" */
export type ClientArrRelInsertInput = {
  readonly data: ReadonlyArray<ClientInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<ClientOnConflict>
}

/** aggregate avg on columns */
export type ClientAvgFields = {
  readonly __typename?: "client_avg_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "client" */
export type ClientAvgOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "client". All fields are combined with a logical 'AND'. */
export type ClientBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<ClientBoolExp>>
  readonly _not?: Maybe<ClientBoolExp>
  readonly _or?: Maybe<ReadonlyArray<ClientBoolExp>>
  readonly activities?: Maybe<ActivityBoolExp>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionBoolExp>
  readonly client_revisions?: Maybe<ClientRevisionBoolExp>
  readonly default_booking_valuation_id?: Maybe<UuidComparisonExp>
  readonly default_booking_valuation_revision?: Maybe<IntComparisonExp>
  readonly email?: Maybe<StringComparisonExp>
  readonly first_name?: Maybe<StringComparisonExp>
  readonly hostfully_client?: Maybe<HostfullyClientBoolExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoices?: Maybe<InvoiceBoolExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly last_name?: Maybe<StringComparisonExp>
  readonly mailing_address?: Maybe<StringComparisonExp>
  readonly management_rate?: Maybe<NumericComparisonExp>
  readonly phone_number?: Maybe<StringComparisonExp>
  readonly prefs?: Maybe<JsonbComparisonExp>
  readonly realties?: Maybe<RealtyBoolExp>
  readonly realtiesByCustomClientId?: Maybe<RealtyBoolExp>
}

/** unique or primary key constraints on table "client" */
export enum ClientConstraint {
  /** unique or primary key constraint on columns "id" */
  ClientPkey = "client_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type ClientDeleteAtPathInput = {
  readonly prefs?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type ClientDeleteElemInput = {
  readonly prefs?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type ClientDeleteKeyInput = {
  readonly prefs?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "client" */
export type ClientIncInput = {
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
}

/** input type for inserting data into table "client" */
export type ClientInsertInput = {
  readonly activities?: Maybe<ActivityArrRelInsertInput>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionObjRelInsertInput>
  readonly client_revisions?: Maybe<ClientRevisionArrRelInsertInput>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  readonly hostfully_client?: Maybe<HostfullyClientObjRelInsertInput>
  /** We should also have hostfully_revision here but it may not be necessary just yet. */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoices?: Maybe<InvoiceArrRelInsertInput>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly realties?: Maybe<RealtyArrRelInsertInput>
  readonly realtiesByCustomClientId?: Maybe<RealtyArrRelInsertInput>
}

/** aggregate max on columns */
export type ClientMaxFields = {
  readonly __typename?: "client_max_fields"
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  /** We should also have hostfully_revision here but it may not be necessary just yet. */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "client" */
export type ClientMaxOrderBy = {
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly email?: Maybe<OrderBy>
  readonly first_name?: Maybe<OrderBy>
  /** We should also have hostfully_revision here but it may not be necessary just yet. */
  readonly hostfully_id?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly last_name?: Maybe<OrderBy>
  readonly mailing_address?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly phone_number?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type ClientMinFields = {
  readonly __typename?: "client_min_fields"
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  /** We should also have hostfully_revision here but it may not be necessary just yet. */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "client" */
export type ClientMinOrderBy = {
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly email?: Maybe<OrderBy>
  readonly first_name?: Maybe<OrderBy>
  /** We should also have hostfully_revision here but it may not be necessary just yet. */
  readonly hostfully_id?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly last_name?: Maybe<OrderBy>
  readonly mailing_address?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly phone_number?: Maybe<OrderBy>
}

/** response of any mutation on the table "client" */
export type ClientMutationResponse = {
  readonly __typename?: "client_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<Client>
}

/** input type for inserting object relation for remote table "client" */
export type ClientObjRelInsertInput = {
  readonly data: ClientInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<ClientOnConflict>
}

/** on_conflict condition type for table "client" */
export type ClientOnConflict = {
  readonly constraint: ClientConstraint
  readonly update_columns?: ReadonlyArray<ClientUpdateColumn>
  readonly where?: Maybe<ClientBoolExp>
}

/** Ordering options when selecting data from "client". */
export type ClientOrderBy = {
  readonly activities_aggregate?: Maybe<ActivityAggregateOrderBy>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionOrderBy>
  readonly client_revisions_aggregate?: Maybe<ClientRevisionAggregateOrderBy>
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly email?: Maybe<OrderBy>
  readonly first_name?: Maybe<OrderBy>
  readonly hostfully_client?: Maybe<HostfullyClientOrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoices_aggregate?: Maybe<InvoiceAggregateOrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly last_name?: Maybe<OrderBy>
  readonly mailing_address?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly phone_number?: Maybe<OrderBy>
  readonly prefs?: Maybe<OrderBy>
  readonly realtiesByCustomClientId_aggregate?: Maybe<RealtyAggregateOrderBy>
  readonly realties_aggregate?: Maybe<RealtyAggregateOrderBy>
}

/** primary key columns input for table: client */
export type ClientPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type ClientPrependInput = {
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "client_revision" */
export type ClientRevision = {
  readonly __typename?: "client_revision"
  /** An object relationship */
  readonly booking_valuation_version?: Maybe<BookingValuationRevision>
  /** An object relationship */
  readonly client: Client
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email: Scalars["String"]
  readonly first_name: Scalars["String"]
  /** An object relationship */
  readonly hostfully_client: HostfullyClient
  readonly hostfully_id: Scalars["uuid"]
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly invoice_versions: ReadonlyArray<Invoice>
  /** An aggregate relationship */
  readonly invoice_versions_aggregate: InvoiceAggregate
  /** An object relationship */
  readonly kooptian?: Maybe<Kooptian>
  readonly kooptian_id: Scalars["uuid"]
  readonly last_name: Scalars["String"]
  readonly mailing_address: Scalars["String"]
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number: Scalars["String"]
  readonly prefs?: Maybe<Scalars["jsonb"]>
  /** An array relationship */
  readonly realty_versions: ReadonlyArray<RealtyRevision>
  /** An aggregate relationship */
  readonly realty_versions_aggregate: RealtyRevisionAggregate
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
}

/** columns and relationships of "client_revision" */
export type ClientRevisionInvoiceVersionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

/** columns and relationships of "client_revision" */
export type ClientRevisionInvoiceVersionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

/** columns and relationships of "client_revision" */
export type ClientRevisionPrefsArgs = {
  path?: Maybe<Scalars["String"]>
}

/** columns and relationships of "client_revision" */
export type ClientRevisionRealtyVersionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyRevisionOrderBy>>
  where?: Maybe<RealtyRevisionBoolExp>
}

/** columns and relationships of "client_revision" */
export type ClientRevisionRealtyVersionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyRevisionOrderBy>>
  where?: Maybe<RealtyRevisionBoolExp>
}

/** aggregated selection of "client_revision" */
export type ClientRevisionAggregate = {
  readonly __typename?: "client_revision_aggregate"
  readonly aggregate?: Maybe<ClientRevisionAggregateFields>
  readonly nodes: ReadonlyArray<ClientRevision>
}

/** aggregate fields of "client_revision" */
export type ClientRevisionAggregateFields = {
  readonly __typename?: "client_revision_aggregate_fields"
  readonly avg?: Maybe<ClientRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<ClientRevisionMaxFields>
  readonly min?: Maybe<ClientRevisionMinFields>
  readonly stddev?: Maybe<ClientRevisionStddevFields>
  readonly stddev_pop?: Maybe<ClientRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<ClientRevisionStddevSampFields>
  readonly sum?: Maybe<ClientRevisionSumFields>
  readonly var_pop?: Maybe<ClientRevisionVarPopFields>
  readonly var_samp?: Maybe<ClientRevisionVarSampFields>
  readonly variance?: Maybe<ClientRevisionVarianceFields>
}

/** aggregate fields of "client_revision" */
export type ClientRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<ClientRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "client_revision" */
export type ClientRevisionAggregateOrderBy = {
  readonly avg?: Maybe<ClientRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<ClientRevisionMaxOrderBy>
  readonly min?: Maybe<ClientRevisionMinOrderBy>
  readonly stddev?: Maybe<ClientRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<ClientRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<ClientRevisionStddevSampOrderBy>
  readonly sum?: Maybe<ClientRevisionSumOrderBy>
  readonly var_pop?: Maybe<ClientRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<ClientRevisionVarSampOrderBy>
  readonly variance?: Maybe<ClientRevisionVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type ClientRevisionAppendInput = {
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "client_revision" */
export type ClientRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<ClientRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<ClientRevisionOnConflict>
}

/** aggregate avg on columns */
export type ClientRevisionAvgFields = {
  readonly __typename?: "client_revision_avg_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "client_revision" */
export type ClientRevisionAvgOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "client_revision". All fields are combined with a logical 'AND'. */
export type ClientRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<ClientRevisionBoolExp>>
  readonly _not?: Maybe<ClientRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<ClientRevisionBoolExp>>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionBoolExp>
  readonly client?: Maybe<ClientBoolExp>
  readonly default_booking_valuation_id?: Maybe<UuidComparisonExp>
  readonly default_booking_valuation_revision?: Maybe<IntComparisonExp>
  readonly email?: Maybe<StringComparisonExp>
  readonly first_name?: Maybe<StringComparisonExp>
  readonly hostfully_client?: Maybe<HostfullyClientBoolExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_versions?: Maybe<InvoiceBoolExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly last_name?: Maybe<StringComparisonExp>
  readonly mailing_address?: Maybe<StringComparisonExp>
  readonly management_rate?: Maybe<NumericComparisonExp>
  readonly phone_number?: Maybe<StringComparisonExp>
  readonly prefs?: Maybe<JsonbComparisonExp>
  readonly realty_versions?: Maybe<RealtyRevisionBoolExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "client_revision" */
export enum ClientRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  ClientRevisionPkey = "client_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type ClientRevisionDeleteAtPathInput = {
  readonly prefs?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type ClientRevisionDeleteElemInput = {
  readonly prefs?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type ClientRevisionDeleteKeyInput = {
  readonly prefs?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "client_revision" */
export type ClientRevisionIncInput = {
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "client_revision" */
export type ClientRevisionInsertInput = {
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionObjRelInsertInput>
  readonly client?: Maybe<ClientObjRelInsertInput>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  readonly hostfully_client?: Maybe<HostfullyClientObjRelInsertInput>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_versions?: Maybe<InvoiceArrRelInsertInput>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly realty_versions?: Maybe<RealtyRevisionArrRelInsertInput>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type ClientRevisionMaxFields = {
  readonly __typename?: "client_revision_max_fields"
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** order by max() on columns of table "client_revision" */
export type ClientRevisionMaxOrderBy = {
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly email?: Maybe<OrderBy>
  readonly first_name?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly last_name?: Maybe<OrderBy>
  readonly mailing_address?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly phone_number?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type ClientRevisionMinFields = {
  readonly __typename?: "client_revision_min_fields"
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** order by min() on columns of table "client_revision" */
export type ClientRevisionMinOrderBy = {
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly email?: Maybe<OrderBy>
  readonly first_name?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly last_name?: Maybe<OrderBy>
  readonly mailing_address?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly phone_number?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** response of any mutation on the table "client_revision" */
export type ClientRevisionMutationResponse = {
  readonly __typename?: "client_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<ClientRevision>
}

/** input type for inserting object relation for remote table "client_revision" */
export type ClientRevisionObjRelInsertInput = {
  readonly data: ClientRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<ClientRevisionOnConflict>
}

/** on_conflict condition type for table "client_revision" */
export type ClientRevisionOnConflict = {
  readonly constraint: ClientRevisionConstraint
  readonly update_columns?: ReadonlyArray<ClientRevisionUpdateColumn>
  readonly where?: Maybe<ClientRevisionBoolExp>
}

/** Ordering options when selecting data from "client_revision". */
export type ClientRevisionOrderBy = {
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionOrderBy>
  readonly client?: Maybe<ClientOrderBy>
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly email?: Maybe<OrderBy>
  readonly first_name?: Maybe<OrderBy>
  readonly hostfully_client?: Maybe<HostfullyClientOrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_versions_aggregate?: Maybe<InvoiceAggregateOrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly last_name?: Maybe<OrderBy>
  readonly mailing_address?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly phone_number?: Maybe<OrderBy>
  readonly prefs?: Maybe<OrderBy>
  readonly realty_versions_aggregate?: Maybe<RealtyRevisionAggregateOrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: client_revision */
export type ClientRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type ClientRevisionPrependInput = {
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "client_revision" */
export enum ClientRevisionSelectColumn {
  /** column name */
  DefaultBookingValuationId = "default_booking_valuation_id",
  /** column name */
  DefaultBookingValuationRevision = "default_booking_valuation_revision",
  /** column name */
  Email = "email",
  /** column name */
  FirstName = "first_name",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  LastName = "last_name",
  /** column name */
  MailingAddress = "mailing_address",
  /** column name */
  ManagementRate = "management_rate",
  /** column name */
  PhoneNumber = "phone_number",
  /** column name */
  Prefs = "prefs",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

/** input type for updating data in table "client_revision" */
export type ClientRevisionSetInput = {
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type ClientRevisionStddevFields = {
  readonly __typename?: "client_revision_stddev_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "client_revision" */
export type ClientRevisionStddevOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type ClientRevisionStddevPopFields = {
  readonly __typename?: "client_revision_stddev_pop_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "client_revision" */
export type ClientRevisionStddevPopOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type ClientRevisionStddevSampFields = {
  readonly __typename?: "client_revision_stddev_samp_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "client_revision" */
export type ClientRevisionStddevSampOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "client_revision" */
export type ClientRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: ClientRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type ClientRevisionStreamCursorValueInput = {
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type ClientRevisionSumFields = {
  readonly __typename?: "client_revision_sum_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "client_revision" */
export type ClientRevisionSumOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** update columns of table "client_revision" */
export enum ClientRevisionUpdateColumn {
  /** column name */
  DefaultBookingValuationId = "default_booking_valuation_id",
  /** column name */
  DefaultBookingValuationRevision = "default_booking_valuation_revision",
  /** column name */
  Email = "email",
  /** column name */
  FirstName = "first_name",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  LastName = "last_name",
  /** column name */
  MailingAddress = "mailing_address",
  /** column name */
  ManagementRate = "management_rate",
  /** column name */
  PhoneNumber = "phone_number",
  /** column name */
  Prefs = "prefs",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

export type ClientRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<ClientRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<ClientRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<ClientRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<ClientRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<ClientRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<ClientRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<ClientRevisionSetInput>
  readonly where: ClientRevisionBoolExp
}

/** aggregate var_pop on columns */
export type ClientRevisionVarPopFields = {
  readonly __typename?: "client_revision_var_pop_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "client_revision" */
export type ClientRevisionVarPopOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type ClientRevisionVarSampFields = {
  readonly __typename?: "client_revision_var_samp_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "client_revision" */
export type ClientRevisionVarSampOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type ClientRevisionVarianceFields = {
  readonly __typename?: "client_revision_variance_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "client_revision" */
export type ClientRevisionVarianceOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** select columns of table "client" */
export enum ClientSelectColumn {
  /** column name */
  DefaultBookingValuationId = "default_booking_valuation_id",
  /** column name */
  DefaultBookingValuationRevision = "default_booking_valuation_revision",
  /** column name */
  Email = "email",
  /** column name */
  FirstName = "first_name",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  LastName = "last_name",
  /** column name */
  MailingAddress = "mailing_address",
  /** column name */
  ManagementRate = "management_rate",
  /** column name */
  PhoneNumber = "phone_number",
  /** column name */
  Prefs = "prefs",
}

/** input type for updating data in table "client" */
export type ClientSetInput = {
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  /** We should also have hostfully_revision here but it may not be necessary just yet. */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** aggregate stddev on columns */
export type ClientStddevFields = {
  readonly __typename?: "client_stddev_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "client" */
export type ClientStddevOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type ClientStddevPopFields = {
  readonly __typename?: "client_stddev_pop_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "client" */
export type ClientStddevPopOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type ClientStddevSampFields = {
  readonly __typename?: "client_stddev_samp_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "client" */
export type ClientStddevSampOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
}

/** Streaming cursor of the table "client" */
export type ClientStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: ClientStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type ClientStreamCursorValueInput = {
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly email?: Maybe<Scalars["String"]>
  readonly first_name?: Maybe<Scalars["String"]>
  /** We should also have hostfully_revision here but it may not be necessary just yet. */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly last_name?: Maybe<Scalars["String"]>
  readonly mailing_address?: Maybe<Scalars["String"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
  readonly phone_number?: Maybe<Scalars["String"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** aggregate sum on columns */
export type ClientSumFields = {
  readonly __typename?: "client_sum_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly management_rate?: Maybe<Scalars["numeric"]>
}

/** order by sum() on columns of table "client" */
export type ClientSumOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
}

/** update columns of table "client" */
export enum ClientUpdateColumn {
  /** column name */
  DefaultBookingValuationId = "default_booking_valuation_id",
  /** column name */
  DefaultBookingValuationRevision = "default_booking_valuation_revision",
  /** column name */
  Email = "email",
  /** column name */
  FirstName = "first_name",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  LastName = "last_name",
  /** column name */
  MailingAddress = "mailing_address",
  /** column name */
  ManagementRate = "management_rate",
  /** column name */
  PhoneNumber = "phone_number",
  /** column name */
  Prefs = "prefs",
}

export type ClientUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<ClientAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<ClientDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<ClientDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<ClientDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<ClientIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<ClientPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<ClientSetInput>
  readonly where: ClientBoolExp
}

/** aggregate var_pop on columns */
export type ClientVarPopFields = {
  readonly __typename?: "client_var_pop_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "client" */
export type ClientVarPopOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type ClientVarSampFields = {
  readonly __typename?: "client_var_samp_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "client" */
export type ClientVarSampOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type ClientVarianceFields = {
  readonly __typename?: "client_variance_fields"
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly management_rate?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "client" */
export type ClientVarianceOrderBy = {
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly management_rate?: Maybe<OrderBy>
}

/** ordering argument of a cursor */
export enum CursorOrdering {
  /** ascending ordering of the cursor */
  Asc = "ASC",
  /** descending ordering of the cursor */
  Desc = "DESC",
}

/** booking date info imported from hostfully */
export type HostfullyBookingLead = {
  readonly __typename?: "hostfully_booking_lead"
  readonly blob: Scalars["jsonb"]
  /** An array relationship */
  readonly bookings: ReadonlyArray<Booking>
  /** An aggregate relationship */
  readonly bookings_aggregate: BookingAggregate
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  /** An object relationship */
  readonly hostfully_booking_order?: Maybe<HostfullyBookingOrder>
  readonly hostfully_id: Scalars["uuid"]
  readonly import_ts: Scalars["timestamptz"]
  readonly status?: Maybe<Scalars["String"]>
}

/** booking date info imported from hostfully */
export type HostfullyBookingLeadBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** booking date info imported from hostfully */
export type HostfullyBookingLeadBookingsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

/** booking date info imported from hostfully */
export type HostfullyBookingLeadBookingsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

/** aggregated selection of "hostfully_booking_lead" */
export type HostfullyBookingLeadAggregate = {
  readonly __typename?: "hostfully_booking_lead_aggregate"
  readonly aggregate?: Maybe<HostfullyBookingLeadAggregateFields>
  readonly nodes: ReadonlyArray<HostfullyBookingLead>
}

/** aggregate fields of "hostfully_booking_lead" */
export type HostfullyBookingLeadAggregateFields = {
  readonly __typename?: "hostfully_booking_lead_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<HostfullyBookingLeadMaxFields>
  readonly min?: Maybe<HostfullyBookingLeadMinFields>
}

/** aggregate fields of "hostfully_booking_lead" */
export type HostfullyBookingLeadAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<HostfullyBookingLeadSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type HostfullyBookingLeadAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** Boolean expression to filter rows from the table "hostfully_booking_lead". All fields are combined with a logical 'AND'. */
export type HostfullyBookingLeadBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<HostfullyBookingLeadBoolExp>>
  readonly _not?: Maybe<HostfullyBookingLeadBoolExp>
  readonly _or?: Maybe<ReadonlyArray<HostfullyBookingLeadBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly bookings?: Maybe<BookingBoolExp>
  readonly guest_first_name?: Maybe<StringComparisonExp>
  readonly guest_last_name?: Maybe<StringComparisonExp>
  readonly hostfully_booking_order?: Maybe<HostfullyBookingOrderBoolExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly import_ts?: Maybe<TimestamptzComparisonExp>
  readonly status?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "hostfully_booking_lead" */
export enum HostfullyBookingLeadConstraint {
  /** unique or primary key constraint on columns "hostfully_id" */
  HostfullyBookingLeadHostfullyIdKey = "hostfully_booking_lead_hostfully_id_key",
  /** unique or primary key constraint on columns "hostfully_id" */
  HostfullyBookingLeadPkey = "hostfully_booking_lead_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type HostfullyBookingLeadDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type HostfullyBookingLeadDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type HostfullyBookingLeadDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for inserting data into table "hostfully_booking_lead" */
export type HostfullyBookingLeadInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly bookings?: Maybe<BookingArrRelInsertInput>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_booking_order?: Maybe<HostfullyBookingOrderObjRelInsertInput>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type HostfullyBookingLeadMaxFields = {
  readonly __typename?: "hostfully_booking_lead_max_fields"
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate min on columns */
export type HostfullyBookingLeadMinFields = {
  readonly __typename?: "hostfully_booking_lead_min_fields"
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** response of any mutation on the table "hostfully_booking_lead" */
export type HostfullyBookingLeadMutationResponse = {
  readonly __typename?: "hostfully_booking_lead_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<HostfullyBookingLead>
}

/** input type for inserting object relation for remote table "hostfully_booking_lead" */
export type HostfullyBookingLeadObjRelInsertInput = {
  readonly data: HostfullyBookingLeadInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<HostfullyBookingLeadOnConflict>
}

/** on_conflict condition type for table "hostfully_booking_lead" */
export type HostfullyBookingLeadOnConflict = {
  readonly constraint: HostfullyBookingLeadConstraint
  readonly update_columns?: ReadonlyArray<HostfullyBookingLeadUpdateColumn>
  readonly where?: Maybe<HostfullyBookingLeadBoolExp>
}

/** Ordering options when selecting data from "hostfully_booking_lead". */
export type HostfullyBookingLeadOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly bookings_aggregate?: Maybe<BookingAggregateOrderBy>
  readonly guest_first_name?: Maybe<OrderBy>
  readonly guest_last_name?: Maybe<OrderBy>
  readonly hostfully_booking_order?: Maybe<HostfullyBookingOrderOrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly import_ts?: Maybe<OrderBy>
  readonly status?: Maybe<OrderBy>
}

/** primary key columns input for table: hostfully_booking_lead */
export type HostfullyBookingLeadPkColumnsInput = {
  readonly hostfully_id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type HostfullyBookingLeadPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevision = {
  readonly __typename?: "hostfully_booking_lead_revision"
  readonly blob: Scalars["jsonb"]
  /** An array relationship */
  readonly booking_versions: ReadonlyArray<BookingRevision>
  /** An aggregate relationship */
  readonly booking_versions_aggregate: BookingRevisionAggregate
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id: Scalars["uuid"]
  readonly import_ts: Scalars["timestamptz"]
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
  readonly status?: Maybe<Scalars["String"]>
}

/** columns and relationships of "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** columns and relationships of "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionBookingVersionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

/** columns and relationships of "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionBookingVersionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

/** aggregated selection of "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionAggregate = {
  readonly __typename?: "hostfully_booking_lead_revision_aggregate"
  readonly aggregate?: Maybe<HostfullyBookingLeadRevisionAggregateFields>
  readonly nodes: ReadonlyArray<HostfullyBookingLeadRevision>
}

/** aggregate fields of "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionAggregateFields = {
  readonly __typename?: "hostfully_booking_lead_revision_aggregate_fields"
  readonly avg?: Maybe<HostfullyBookingLeadRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<HostfullyBookingLeadRevisionMaxFields>
  readonly min?: Maybe<HostfullyBookingLeadRevisionMinFields>
  readonly stddev?: Maybe<HostfullyBookingLeadRevisionStddevFields>
  readonly stddev_pop?: Maybe<HostfullyBookingLeadRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<HostfullyBookingLeadRevisionStddevSampFields>
  readonly sum?: Maybe<HostfullyBookingLeadRevisionSumFields>
  readonly var_pop?: Maybe<HostfullyBookingLeadRevisionVarPopFields>
  readonly var_samp?: Maybe<HostfullyBookingLeadRevisionVarSampFields>
  readonly variance?: Maybe<HostfullyBookingLeadRevisionVarianceFields>
}

/** aggregate fields of "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type HostfullyBookingLeadRevisionAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** aggregate avg on columns */
export type HostfullyBookingLeadRevisionAvgFields = {
  readonly __typename?: "hostfully_booking_lead_revision_avg_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Boolean expression to filter rows from the table "hostfully_booking_lead_revision". All fields are combined with a logical 'AND'. */
export type HostfullyBookingLeadRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionBoolExp>>
  readonly _not?: Maybe<HostfullyBookingLeadRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly booking_versions?: Maybe<BookingRevisionBoolExp>
  readonly guest_first_name?: Maybe<StringComparisonExp>
  readonly guest_last_name?: Maybe<StringComparisonExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly import_ts?: Maybe<TimestamptzComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
  readonly status?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "hostfully_booking_lead_revision" */
export enum HostfullyBookingLeadRevisionConstraint {
  /** unique or primary key constraint on columns "hostfully_id", "revision" */
  HostfullyBookingLeadRevisionPkey = "hostfully_booking_lead_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type HostfullyBookingLeadRevisionDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type HostfullyBookingLeadRevisionDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type HostfullyBookingLeadRevisionDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionIncInput = {
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly booking_versions?: Maybe<BookingRevisionArrRelInsertInput>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type HostfullyBookingLeadRevisionMaxFields = {
  readonly __typename?: "hostfully_booking_lead_revision_max_fields"
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate min on columns */
export type HostfullyBookingLeadRevisionMinFields = {
  readonly __typename?: "hostfully_booking_lead_revision_min_fields"
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** response of any mutation on the table "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionMutationResponse = {
  readonly __typename?: "hostfully_booking_lead_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<HostfullyBookingLeadRevision>
}

/** input type for inserting object relation for remote table "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionObjRelInsertInput = {
  readonly data: HostfullyBookingLeadRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<HostfullyBookingLeadRevisionOnConflict>
}

/** on_conflict condition type for table "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionOnConflict = {
  readonly constraint: HostfullyBookingLeadRevisionConstraint
  readonly update_columns?: ReadonlyArray<HostfullyBookingLeadRevisionUpdateColumn>
  readonly where?: Maybe<HostfullyBookingLeadRevisionBoolExp>
}

/** Ordering options when selecting data from "hostfully_booking_lead_revision". */
export type HostfullyBookingLeadRevisionOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly booking_versions_aggregate?: Maybe<BookingRevisionAggregateOrderBy>
  readonly guest_first_name?: Maybe<OrderBy>
  readonly guest_last_name?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly import_ts?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly status?: Maybe<OrderBy>
}

/** primary key columns input for table: hostfully_booking_lead_revision */
export type HostfullyBookingLeadRevisionPkColumnsInput = {
  readonly hostfully_id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type HostfullyBookingLeadRevisionPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "hostfully_booking_lead_revision" */
export enum HostfullyBookingLeadRevisionSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  GuestFirstName = "guest_first_name",
  /** column name */
  GuestLastName = "guest_last_name",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  Status = "status",
}

/** input type for updating data in table "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type HostfullyBookingLeadRevisionStddevFields = {
  readonly __typename?: "hostfully_booking_lead_revision_stddev_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_pop on columns */
export type HostfullyBookingLeadRevisionStddevPopFields = {
  readonly __typename?: "hostfully_booking_lead_revision_stddev_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_samp on columns */
export type HostfullyBookingLeadRevisionStddevSampFields = {
  readonly __typename?: "hostfully_booking_lead_revision_stddev_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Streaming cursor of the table "hostfully_booking_lead_revision" */
export type HostfullyBookingLeadRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: HostfullyBookingLeadRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type HostfullyBookingLeadRevisionStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type HostfullyBookingLeadRevisionSumFields = {
  readonly __typename?: "hostfully_booking_lead_revision_sum_fields"
  readonly revision?: Maybe<Scalars["Int"]>
}

/** update columns of table "hostfully_booking_lead_revision" */
export enum HostfullyBookingLeadRevisionUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  GuestFirstName = "guest_first_name",
  /** column name */
  GuestLastName = "guest_last_name",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  Status = "status",
}

export type HostfullyBookingLeadRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<HostfullyBookingLeadRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<HostfullyBookingLeadRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<HostfullyBookingLeadRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<HostfullyBookingLeadRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<HostfullyBookingLeadRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<HostfullyBookingLeadRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<HostfullyBookingLeadRevisionSetInput>
  readonly where: HostfullyBookingLeadRevisionBoolExp
}

/** aggregate var_pop on columns */
export type HostfullyBookingLeadRevisionVarPopFields = {
  readonly __typename?: "hostfully_booking_lead_revision_var_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate var_samp on columns */
export type HostfullyBookingLeadRevisionVarSampFields = {
  readonly __typename?: "hostfully_booking_lead_revision_var_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate variance on columns */
export type HostfullyBookingLeadRevisionVarianceFields = {
  readonly __typename?: "hostfully_booking_lead_revision_variance_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** select columns of table "hostfully_booking_lead" */
export enum HostfullyBookingLeadSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  GuestFirstName = "guest_first_name",
  /** column name */
  GuestLastName = "guest_last_name",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Status = "status",
}

/** input type for updating data in table "hostfully_booking_lead" */
export type HostfullyBookingLeadSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** Streaming cursor of the table "hostfully_booking_lead" */
export type HostfullyBookingLeadStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: HostfullyBookingLeadStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type HostfullyBookingLeadStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly guest_first_name?: Maybe<Scalars["String"]>
  readonly guest_last_name?: Maybe<Scalars["String"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly status?: Maybe<Scalars["String"]>
}

/** update columns of table "hostfully_booking_lead" */
export enum HostfullyBookingLeadUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  GuestFirstName = "guest_first_name",
  /** column name */
  GuestLastName = "guest_last_name",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Status = "status",
}

export type HostfullyBookingLeadUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<HostfullyBookingLeadAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<HostfullyBookingLeadDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<HostfullyBookingLeadDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<HostfullyBookingLeadDeleteKeyInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<HostfullyBookingLeadPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<HostfullyBookingLeadSetInput>
  readonly where: HostfullyBookingLeadBoolExp
}

/** booking payment info imported from hostfully */
export type HostfullyBookingOrder = {
  readonly __typename?: "hostfully_booking_order"
  readonly blob: Scalars["jsonb"]
  /** An array relationship */
  readonly bookings: ReadonlyArray<Booking>
  /** An aggregate relationship */
  readonly bookings_aggregate: BookingAggregate
  /** An object relationship */
  readonly hostfully_booking_lead: HostfullyBookingLead
  /** this field can be null because Hostfully didn't start giving these entities IDs until November 2019 */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  /** every single order corresponds uniquely to a single lead. To everyone outside Hostfully, an order and a lead are conceptually the same thing. Inside of Hostfully, orders are where booking financial info goes and leads are where booking date info goes. */
  readonly hostfully_lead_id: Scalars["uuid"]
  readonly import_ts: Scalars["timestamptz"]
}

/** booking payment info imported from hostfully */
export type HostfullyBookingOrderBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** booking payment info imported from hostfully */
export type HostfullyBookingOrderBookingsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

/** booking payment info imported from hostfully */
export type HostfullyBookingOrderBookingsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

/** aggregated selection of "hostfully_booking_order" */
export type HostfullyBookingOrderAggregate = {
  readonly __typename?: "hostfully_booking_order_aggregate"
  readonly aggregate?: Maybe<HostfullyBookingOrderAggregateFields>
  readonly nodes: ReadonlyArray<HostfullyBookingOrder>
}

/** aggregate fields of "hostfully_booking_order" */
export type HostfullyBookingOrderAggregateFields = {
  readonly __typename?: "hostfully_booking_order_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<HostfullyBookingOrderMaxFields>
  readonly min?: Maybe<HostfullyBookingOrderMinFields>
}

/** aggregate fields of "hostfully_booking_order" */
export type HostfullyBookingOrderAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<HostfullyBookingOrderSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type HostfullyBookingOrderAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** Boolean expression to filter rows from the table "hostfully_booking_order". All fields are combined with a logical 'AND'. */
export type HostfullyBookingOrderBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<HostfullyBookingOrderBoolExp>>
  readonly _not?: Maybe<HostfullyBookingOrderBoolExp>
  readonly _or?: Maybe<ReadonlyArray<HostfullyBookingOrderBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly bookings?: Maybe<BookingBoolExp>
  readonly hostfully_booking_lead?: Maybe<HostfullyBookingLeadBoolExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly hostfully_lead_id?: Maybe<UuidComparisonExp>
  readonly import_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "hostfully_booking_order" */
export enum HostfullyBookingOrderConstraint {
  /** unique or primary key constraint on columns "hostfully_id" */
  HostfullyBookingOrderHostfullyIdKey = "hostfully_booking_order_hostfully_id_key",
  /** unique or primary key constraint on columns "hostfully_lead_id" */
  HostfullyBookingOrderHostfullyLeadIdKey = "hostfully_booking_order_hostfully_lead_id_key",
  /** unique or primary key constraint on columns "hostfully_lead_id" */
  HostfullyBookingOrderPkey = "hostfully_booking_order_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type HostfullyBookingOrderDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type HostfullyBookingOrderDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type HostfullyBookingOrderDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for inserting data into table "hostfully_booking_order" */
export type HostfullyBookingOrderInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly bookings?: Maybe<BookingArrRelInsertInput>
  readonly hostfully_booking_lead?: Maybe<HostfullyBookingLeadObjRelInsertInput>
  /** this field can be null because Hostfully didn't start giving these entities IDs until November 2019 */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  /** every single order corresponds uniquely to a single lead. To everyone outside Hostfully, an order and a lead are conceptually the same thing. Inside of Hostfully, orders are where booking financial info goes and leads are where booking date info goes. */
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type HostfullyBookingOrderMaxFields = {
  readonly __typename?: "hostfully_booking_order_max_fields"
  /** this field can be null because Hostfully didn't start giving these entities IDs until November 2019 */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  /** every single order corresponds uniquely to a single lead. To everyone outside Hostfully, an order and a lead are conceptually the same thing. Inside of Hostfully, orders are where booking financial info goes and leads are where booking date info goes. */
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type HostfullyBookingOrderMinFields = {
  readonly __typename?: "hostfully_booking_order_min_fields"
  /** this field can be null because Hostfully didn't start giving these entities IDs until November 2019 */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  /** every single order corresponds uniquely to a single lead. To everyone outside Hostfully, an order and a lead are conceptually the same thing. Inside of Hostfully, orders are where booking financial info goes and leads are where booking date info goes. */
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "hostfully_booking_order" */
export type HostfullyBookingOrderMutationResponse = {
  readonly __typename?: "hostfully_booking_order_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<HostfullyBookingOrder>
}

/** input type for inserting object relation for remote table "hostfully_booking_order" */
export type HostfullyBookingOrderObjRelInsertInput = {
  readonly data: HostfullyBookingOrderInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<HostfullyBookingOrderOnConflict>
}

/** on_conflict condition type for table "hostfully_booking_order" */
export type HostfullyBookingOrderOnConflict = {
  readonly constraint: HostfullyBookingOrderConstraint
  readonly update_columns?: ReadonlyArray<HostfullyBookingOrderUpdateColumn>
  readonly where?: Maybe<HostfullyBookingOrderBoolExp>
}

/** Ordering options when selecting data from "hostfully_booking_order". */
export type HostfullyBookingOrderOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly bookings_aggregate?: Maybe<BookingAggregateOrderBy>
  readonly hostfully_booking_lead?: Maybe<HostfullyBookingLeadOrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly hostfully_lead_id?: Maybe<OrderBy>
  readonly import_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: hostfully_booking_order */
export type HostfullyBookingOrderPkColumnsInput = {
  /** every single order corresponds uniquely to a single lead. To everyone outside Hostfully, an order and a lead are conceptually the same thing. Inside of Hostfully, orders are where booking financial info goes and leads are where booking date info goes. */
  readonly hostfully_lead_id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type HostfullyBookingOrderPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevision = {
  readonly __typename?: "hostfully_booking_order_revision"
  readonly blob: Scalars["jsonb"]
  /** An array relationship */
  readonly booking_versions: ReadonlyArray<BookingRevision>
  /** An aggregate relationship */
  readonly booking_versions_aggregate: BookingRevisionAggregate
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_id: Scalars["uuid"]
  readonly import_ts: Scalars["timestamptz"]
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
}

/** columns and relationships of "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** columns and relationships of "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionBookingVersionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

/** columns and relationships of "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionBookingVersionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

/** aggregated selection of "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionAggregate = {
  readonly __typename?: "hostfully_booking_order_revision_aggregate"
  readonly aggregate?: Maybe<HostfullyBookingOrderRevisionAggregateFields>
  readonly nodes: ReadonlyArray<HostfullyBookingOrderRevision>
}

/** aggregate fields of "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionAggregateFields = {
  readonly __typename?: "hostfully_booking_order_revision_aggregate_fields"
  readonly avg?: Maybe<HostfullyBookingOrderRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<HostfullyBookingOrderRevisionMaxFields>
  readonly min?: Maybe<HostfullyBookingOrderRevisionMinFields>
  readonly stddev?: Maybe<HostfullyBookingOrderRevisionStddevFields>
  readonly stddev_pop?: Maybe<HostfullyBookingOrderRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<HostfullyBookingOrderRevisionStddevSampFields>
  readonly sum?: Maybe<HostfullyBookingOrderRevisionSumFields>
  readonly var_pop?: Maybe<HostfullyBookingOrderRevisionVarPopFields>
  readonly var_samp?: Maybe<HostfullyBookingOrderRevisionVarSampFields>
  readonly variance?: Maybe<HostfullyBookingOrderRevisionVarianceFields>
}

/** aggregate fields of "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type HostfullyBookingOrderRevisionAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** aggregate avg on columns */
export type HostfullyBookingOrderRevisionAvgFields = {
  readonly __typename?: "hostfully_booking_order_revision_avg_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Boolean expression to filter rows from the table "hostfully_booking_order_revision". All fields are combined with a logical 'AND'. */
export type HostfullyBookingOrderRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionBoolExp>>
  readonly _not?: Maybe<HostfullyBookingOrderRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly booking_versions?: Maybe<BookingRevisionBoolExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly hostfully_lead_id?: Maybe<UuidComparisonExp>
  readonly import_ts?: Maybe<TimestamptzComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "hostfully_booking_order_revision" */
export enum HostfullyBookingOrderRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "hostfully_lead_id" */
  HostfullyBookingOrderRevisionPkey = "hostfully_booking_order_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type HostfullyBookingOrderRevisionDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type HostfullyBookingOrderRevisionDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type HostfullyBookingOrderRevisionDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionIncInput = {
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly booking_versions?: Maybe<BookingRevisionArrRelInsertInput>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type HostfullyBookingOrderRevisionMaxFields = {
  readonly __typename?: "hostfully_booking_order_revision_max_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type HostfullyBookingOrderRevisionMinFields = {
  readonly __typename?: "hostfully_booking_order_revision_min_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionMutationResponse = {
  readonly __typename?: "hostfully_booking_order_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<HostfullyBookingOrderRevision>
}

/** input type for inserting object relation for remote table "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionObjRelInsertInput = {
  readonly data: HostfullyBookingOrderRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<HostfullyBookingOrderRevisionOnConflict>
}

/** on_conflict condition type for table "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionOnConflict = {
  readonly constraint: HostfullyBookingOrderRevisionConstraint
  readonly update_columns?: ReadonlyArray<HostfullyBookingOrderRevisionUpdateColumn>
  readonly where?: Maybe<HostfullyBookingOrderRevisionBoolExp>
}

/** Ordering options when selecting data from "hostfully_booking_order_revision". */
export type HostfullyBookingOrderRevisionOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly booking_versions_aggregate?: Maybe<BookingRevisionAggregateOrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly hostfully_lead_id?: Maybe<OrderBy>
  readonly import_ts?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: hostfully_booking_order_revision */
export type HostfullyBookingOrderRevisionPkColumnsInput = {
  readonly hostfully_lead_id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type HostfullyBookingOrderRevisionPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "hostfully_booking_order_revision" */
export enum HostfullyBookingOrderRevisionSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  HostfullyLeadId = "hostfully_lead_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

/** input type for updating data in table "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type HostfullyBookingOrderRevisionStddevFields = {
  readonly __typename?: "hostfully_booking_order_revision_stddev_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_pop on columns */
export type HostfullyBookingOrderRevisionStddevPopFields = {
  readonly __typename?: "hostfully_booking_order_revision_stddev_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_samp on columns */
export type HostfullyBookingOrderRevisionStddevSampFields = {
  readonly __typename?: "hostfully_booking_order_revision_stddev_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Streaming cursor of the table "hostfully_booking_order_revision" */
export type HostfullyBookingOrderRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: HostfullyBookingOrderRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type HostfullyBookingOrderRevisionStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type HostfullyBookingOrderRevisionSumFields = {
  readonly __typename?: "hostfully_booking_order_revision_sum_fields"
  readonly revision?: Maybe<Scalars["Int"]>
}

/** update columns of table "hostfully_booking_order_revision" */
export enum HostfullyBookingOrderRevisionUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  HostfullyLeadId = "hostfully_lead_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

export type HostfullyBookingOrderRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<HostfullyBookingOrderRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<HostfullyBookingOrderRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<HostfullyBookingOrderRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<HostfullyBookingOrderRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<HostfullyBookingOrderRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<HostfullyBookingOrderRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<HostfullyBookingOrderRevisionSetInput>
  readonly where: HostfullyBookingOrderRevisionBoolExp
}

/** aggregate var_pop on columns */
export type HostfullyBookingOrderRevisionVarPopFields = {
  readonly __typename?: "hostfully_booking_order_revision_var_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate var_samp on columns */
export type HostfullyBookingOrderRevisionVarSampFields = {
  readonly __typename?: "hostfully_booking_order_revision_var_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate variance on columns */
export type HostfullyBookingOrderRevisionVarianceFields = {
  readonly __typename?: "hostfully_booking_order_revision_variance_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** select columns of table "hostfully_booking_order" */
export enum HostfullyBookingOrderSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  HostfullyLeadId = "hostfully_lead_id",
  /** column name */
  ImportTs = "import_ts",
}

/** input type for updating data in table "hostfully_booking_order" */
export type HostfullyBookingOrderSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  /** this field can be null because Hostfully didn't start giving these entities IDs until November 2019 */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  /** every single order corresponds uniquely to a single lead. To everyone outside Hostfully, an order and a lead are conceptually the same thing. Inside of Hostfully, orders are where booking financial info goes and leads are where booking date info goes. */
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** Streaming cursor of the table "hostfully_booking_order" */
export type HostfullyBookingOrderStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: HostfullyBookingOrderStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type HostfullyBookingOrderStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  /** this field can be null because Hostfully didn't start giving these entities IDs until November 2019 */
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  /** every single order corresponds uniquely to a single lead. To everyone outside Hostfully, an order and a lead are conceptually the same thing. Inside of Hostfully, orders are where booking financial info goes and leads are where booking date info goes. */
  readonly hostfully_lead_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** update columns of table "hostfully_booking_order" */
export enum HostfullyBookingOrderUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  HostfullyLeadId = "hostfully_lead_id",
  /** column name */
  ImportTs = "import_ts",
}

export type HostfullyBookingOrderUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<HostfullyBookingOrderAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<HostfullyBookingOrderDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<HostfullyBookingOrderDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<HostfullyBookingOrderDeleteKeyInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<HostfullyBookingOrderPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<HostfullyBookingOrderSetInput>
  readonly where: HostfullyBookingOrderBoolExp
}

/** client info imported from hostfully */
export type HostfullyClient = {
  readonly __typename?: "hostfully_client"
  readonly blob: Scalars["jsonb"]
  /** An array relationship */
  readonly clients: ReadonlyArray<Client>
  /** An aggregate relationship */
  readonly clients_aggregate: ClientAggregate
  readonly hostfully_id: Scalars["uuid"]
  readonly import_ts: Scalars["timestamptz"]
}

/** client info imported from hostfully */
export type HostfullyClientBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** client info imported from hostfully */
export type HostfullyClientClientsArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientOrderBy>>
  where?: Maybe<ClientBoolExp>
}

/** client info imported from hostfully */
export type HostfullyClientClientsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientOrderBy>>
  where?: Maybe<ClientBoolExp>
}

/** aggregated selection of "hostfully_client" */
export type HostfullyClientAggregate = {
  readonly __typename?: "hostfully_client_aggregate"
  readonly aggregate?: Maybe<HostfullyClientAggregateFields>
  readonly nodes: ReadonlyArray<HostfullyClient>
}

/** aggregate fields of "hostfully_client" */
export type HostfullyClientAggregateFields = {
  readonly __typename?: "hostfully_client_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<HostfullyClientMaxFields>
  readonly min?: Maybe<HostfullyClientMinFields>
}

/** aggregate fields of "hostfully_client" */
export type HostfullyClientAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<HostfullyClientSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type HostfullyClientAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** Boolean expression to filter rows from the table "hostfully_client". All fields are combined with a logical 'AND'. */
export type HostfullyClientBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<HostfullyClientBoolExp>>
  readonly _not?: Maybe<HostfullyClientBoolExp>
  readonly _or?: Maybe<ReadonlyArray<HostfullyClientBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly clients?: Maybe<ClientBoolExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly import_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "hostfully_client" */
export enum HostfullyClientConstraint {
  /** unique or primary key constraint on columns "hostfully_id" */
  HostfullyClientPkey = "hostfully_client_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type HostfullyClientDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type HostfullyClientDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type HostfullyClientDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for inserting data into table "hostfully_client" */
export type HostfullyClientInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly clients?: Maybe<ClientArrRelInsertInput>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type HostfullyClientMaxFields = {
  readonly __typename?: "hostfully_client_max_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type HostfullyClientMinFields = {
  readonly __typename?: "hostfully_client_min_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "hostfully_client" */
export type HostfullyClientMutationResponse = {
  readonly __typename?: "hostfully_client_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<HostfullyClient>
}

/** input type for inserting object relation for remote table "hostfully_client" */
export type HostfullyClientObjRelInsertInput = {
  readonly data: HostfullyClientInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<HostfullyClientOnConflict>
}

/** on_conflict condition type for table "hostfully_client" */
export type HostfullyClientOnConflict = {
  readonly constraint: HostfullyClientConstraint
  readonly update_columns?: ReadonlyArray<HostfullyClientUpdateColumn>
  readonly where?: Maybe<HostfullyClientBoolExp>
}

/** Ordering options when selecting data from "hostfully_client". */
export type HostfullyClientOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly clients_aggregate?: Maybe<ClientAggregateOrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly import_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: hostfully_client */
export type HostfullyClientPkColumnsInput = {
  readonly hostfully_id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type HostfullyClientPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "hostfully_client_revision" */
export type HostfullyClientRevision = {
  readonly __typename?: "hostfully_client_revision"
  readonly blob: Scalars["jsonb"]
  readonly hostfully_id: Scalars["uuid"]
  readonly import_ts: Scalars["timestamptz"]
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
}

/** columns and relationships of "hostfully_client_revision" */
export type HostfullyClientRevisionBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "hostfully_client_revision" */
export type HostfullyClientRevisionAggregate = {
  readonly __typename?: "hostfully_client_revision_aggregate"
  readonly aggregate?: Maybe<HostfullyClientRevisionAggregateFields>
  readonly nodes: ReadonlyArray<HostfullyClientRevision>
}

/** aggregate fields of "hostfully_client_revision" */
export type HostfullyClientRevisionAggregateFields = {
  readonly __typename?: "hostfully_client_revision_aggregate_fields"
  readonly avg?: Maybe<HostfullyClientRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<HostfullyClientRevisionMaxFields>
  readonly min?: Maybe<HostfullyClientRevisionMinFields>
  readonly stddev?: Maybe<HostfullyClientRevisionStddevFields>
  readonly stddev_pop?: Maybe<HostfullyClientRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<HostfullyClientRevisionStddevSampFields>
  readonly sum?: Maybe<HostfullyClientRevisionSumFields>
  readonly var_pop?: Maybe<HostfullyClientRevisionVarPopFields>
  readonly var_samp?: Maybe<HostfullyClientRevisionVarSampFields>
  readonly variance?: Maybe<HostfullyClientRevisionVarianceFields>
}

/** aggregate fields of "hostfully_client_revision" */
export type HostfullyClientRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<HostfullyClientRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type HostfullyClientRevisionAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** aggregate avg on columns */
export type HostfullyClientRevisionAvgFields = {
  readonly __typename?: "hostfully_client_revision_avg_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Boolean expression to filter rows from the table "hostfully_client_revision". All fields are combined with a logical 'AND'. */
export type HostfullyClientRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<HostfullyClientRevisionBoolExp>>
  readonly _not?: Maybe<HostfullyClientRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<HostfullyClientRevisionBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly import_ts?: Maybe<TimestamptzComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "hostfully_client_revision" */
export enum HostfullyClientRevisionConstraint {
  /** unique or primary key constraint on columns "hostfully_id", "revision" */
  HostfullyClientRevisionPkey = "hostfully_client_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type HostfullyClientRevisionDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type HostfullyClientRevisionDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type HostfullyClientRevisionDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "hostfully_client_revision" */
export type HostfullyClientRevisionIncInput = {
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "hostfully_client_revision" */
export type HostfullyClientRevisionInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type HostfullyClientRevisionMaxFields = {
  readonly __typename?: "hostfully_client_revision_max_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type HostfullyClientRevisionMinFields = {
  readonly __typename?: "hostfully_client_revision_min_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "hostfully_client_revision" */
export type HostfullyClientRevisionMutationResponse = {
  readonly __typename?: "hostfully_client_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<HostfullyClientRevision>
}

/** on_conflict condition type for table "hostfully_client_revision" */
export type HostfullyClientRevisionOnConflict = {
  readonly constraint: HostfullyClientRevisionConstraint
  readonly update_columns?: ReadonlyArray<HostfullyClientRevisionUpdateColumn>
  readonly where?: Maybe<HostfullyClientRevisionBoolExp>
}

/** Ordering options when selecting data from "hostfully_client_revision". */
export type HostfullyClientRevisionOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly import_ts?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: hostfully_client_revision */
export type HostfullyClientRevisionPkColumnsInput = {
  readonly hostfully_id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type HostfullyClientRevisionPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "hostfully_client_revision" */
export enum HostfullyClientRevisionSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

/** input type for updating data in table "hostfully_client_revision" */
export type HostfullyClientRevisionSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type HostfullyClientRevisionStddevFields = {
  readonly __typename?: "hostfully_client_revision_stddev_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_pop on columns */
export type HostfullyClientRevisionStddevPopFields = {
  readonly __typename?: "hostfully_client_revision_stddev_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_samp on columns */
export type HostfullyClientRevisionStddevSampFields = {
  readonly __typename?: "hostfully_client_revision_stddev_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Streaming cursor of the table "hostfully_client_revision" */
export type HostfullyClientRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: HostfullyClientRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type HostfullyClientRevisionStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type HostfullyClientRevisionSumFields = {
  readonly __typename?: "hostfully_client_revision_sum_fields"
  readonly revision?: Maybe<Scalars["Int"]>
}

/** update columns of table "hostfully_client_revision" */
export enum HostfullyClientRevisionUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

export type HostfullyClientRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<HostfullyClientRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<HostfullyClientRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<HostfullyClientRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<HostfullyClientRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<HostfullyClientRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<HostfullyClientRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<HostfullyClientRevisionSetInput>
  readonly where: HostfullyClientRevisionBoolExp
}

/** aggregate var_pop on columns */
export type HostfullyClientRevisionVarPopFields = {
  readonly __typename?: "hostfully_client_revision_var_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate var_samp on columns */
export type HostfullyClientRevisionVarSampFields = {
  readonly __typename?: "hostfully_client_revision_var_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate variance on columns */
export type HostfullyClientRevisionVarianceFields = {
  readonly __typename?: "hostfully_client_revision_variance_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** select columns of table "hostfully_client" */
export enum HostfullyClientSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
}

/** input type for updating data in table "hostfully_client" */
export type HostfullyClientSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** Streaming cursor of the table "hostfully_client" */
export type HostfullyClientStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: HostfullyClientStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type HostfullyClientStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** update columns of table "hostfully_client" */
export enum HostfullyClientUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
}

export type HostfullyClientUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<HostfullyClientAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<HostfullyClientDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<HostfullyClientDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<HostfullyClientDeleteKeyInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<HostfullyClientPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<HostfullyClientSetInput>
  readonly where: HostfullyClientBoolExp
}

/** realty info imported from hostfully */
export type HostfullyRealty = {
  readonly __typename?: "hostfully_realty"
  readonly blob: Scalars["jsonb"]
  readonly hostfully_id: Scalars["uuid"]
  readonly import_ts: Scalars["timestamptz"]
  /** An array relationship */
  readonly realties: ReadonlyArray<Realty>
  /** An aggregate relationship */
  readonly realties_aggregate: RealtyAggregate
}

/** realty info imported from hostfully */
export type HostfullyRealtyBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** realty info imported from hostfully */
export type HostfullyRealtyRealtiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

/** realty info imported from hostfully */
export type HostfullyRealtyRealtiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

/** aggregated selection of "hostfully_realty" */
export type HostfullyRealtyAggregate = {
  readonly __typename?: "hostfully_realty_aggregate"
  readonly aggregate?: Maybe<HostfullyRealtyAggregateFields>
  readonly nodes: ReadonlyArray<HostfullyRealty>
}

/** aggregate fields of "hostfully_realty" */
export type HostfullyRealtyAggregateFields = {
  readonly __typename?: "hostfully_realty_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<HostfullyRealtyMaxFields>
  readonly min?: Maybe<HostfullyRealtyMinFields>
}

/** aggregate fields of "hostfully_realty" */
export type HostfullyRealtyAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<HostfullyRealtySelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type HostfullyRealtyAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** Boolean expression to filter rows from the table "hostfully_realty". All fields are combined with a logical 'AND'. */
export type HostfullyRealtyBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<HostfullyRealtyBoolExp>>
  readonly _not?: Maybe<HostfullyRealtyBoolExp>
  readonly _or?: Maybe<ReadonlyArray<HostfullyRealtyBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly import_ts?: Maybe<TimestamptzComparisonExp>
  readonly realties?: Maybe<RealtyBoolExp>
}

/** unique or primary key constraints on table "hostfully_realty" */
export enum HostfullyRealtyConstraint {
  /** unique or primary key constraint on columns "hostfully_id" */
  HostfullyRealtyHostfullyIdKey = "hostfully_realty_hostfully_id_key",
  /** unique or primary key constraint on columns "hostfully_id" */
  HostfullyRealtyPkey = "hostfully_realty_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type HostfullyRealtyDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type HostfullyRealtyDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type HostfullyRealtyDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for inserting data into table "hostfully_realty" */
export type HostfullyRealtyInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly realties?: Maybe<RealtyArrRelInsertInput>
}

/** aggregate max on columns */
export type HostfullyRealtyMaxFields = {
  readonly __typename?: "hostfully_realty_max_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type HostfullyRealtyMinFields = {
  readonly __typename?: "hostfully_realty_min_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "hostfully_realty" */
export type HostfullyRealtyMutationResponse = {
  readonly __typename?: "hostfully_realty_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<HostfullyRealty>
}

/** on_conflict condition type for table "hostfully_realty" */
export type HostfullyRealtyOnConflict = {
  readonly constraint: HostfullyRealtyConstraint
  readonly update_columns?: ReadonlyArray<HostfullyRealtyUpdateColumn>
  readonly where?: Maybe<HostfullyRealtyBoolExp>
}

/** Ordering options when selecting data from "hostfully_realty". */
export type HostfullyRealtyOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly import_ts?: Maybe<OrderBy>
  readonly realties_aggregate?: Maybe<RealtyAggregateOrderBy>
}

/** primary key columns input for table: hostfully_realty */
export type HostfullyRealtyPkColumnsInput = {
  readonly hostfully_id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type HostfullyRealtyPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "hostfully_realty_revision" */
export type HostfullyRealtyRevision = {
  readonly __typename?: "hostfully_realty_revision"
  readonly blob: Scalars["jsonb"]
  readonly hostfully_id: Scalars["uuid"]
  readonly import_ts: Scalars["timestamptz"]
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
}

/** columns and relationships of "hostfully_realty_revision" */
export type HostfullyRealtyRevisionBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "hostfully_realty_revision" */
export type HostfullyRealtyRevisionAggregate = {
  readonly __typename?: "hostfully_realty_revision_aggregate"
  readonly aggregate?: Maybe<HostfullyRealtyRevisionAggregateFields>
  readonly nodes: ReadonlyArray<HostfullyRealtyRevision>
}

/** aggregate fields of "hostfully_realty_revision" */
export type HostfullyRealtyRevisionAggregateFields = {
  readonly __typename?: "hostfully_realty_revision_aggregate_fields"
  readonly avg?: Maybe<HostfullyRealtyRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<HostfullyRealtyRevisionMaxFields>
  readonly min?: Maybe<HostfullyRealtyRevisionMinFields>
  readonly stddev?: Maybe<HostfullyRealtyRevisionStddevFields>
  readonly stddev_pop?: Maybe<HostfullyRealtyRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<HostfullyRealtyRevisionStddevSampFields>
  readonly sum?: Maybe<HostfullyRealtyRevisionSumFields>
  readonly var_pop?: Maybe<HostfullyRealtyRevisionVarPopFields>
  readonly var_samp?: Maybe<HostfullyRealtyRevisionVarSampFields>
  readonly variance?: Maybe<HostfullyRealtyRevisionVarianceFields>
}

/** aggregate fields of "hostfully_realty_revision" */
export type HostfullyRealtyRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<HostfullyRealtyRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type HostfullyRealtyRevisionAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** aggregate avg on columns */
export type HostfullyRealtyRevisionAvgFields = {
  readonly __typename?: "hostfully_realty_revision_avg_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Boolean expression to filter rows from the table "hostfully_realty_revision". All fields are combined with a logical 'AND'. */
export type HostfullyRealtyRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<HostfullyRealtyRevisionBoolExp>>
  readonly _not?: Maybe<HostfullyRealtyRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<HostfullyRealtyRevisionBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly import_ts?: Maybe<TimestamptzComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "hostfully_realty_revision" */
export enum HostfullyRealtyRevisionConstraint {
  /** unique or primary key constraint on columns "hostfully_id", "revision" */
  HostfullyRealtyRevisionPkey = "hostfully_realty_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type HostfullyRealtyRevisionDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type HostfullyRealtyRevisionDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type HostfullyRealtyRevisionDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "hostfully_realty_revision" */
export type HostfullyRealtyRevisionIncInput = {
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "hostfully_realty_revision" */
export type HostfullyRealtyRevisionInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type HostfullyRealtyRevisionMaxFields = {
  readonly __typename?: "hostfully_realty_revision_max_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type HostfullyRealtyRevisionMinFields = {
  readonly __typename?: "hostfully_realty_revision_min_fields"
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "hostfully_realty_revision" */
export type HostfullyRealtyRevisionMutationResponse = {
  readonly __typename?: "hostfully_realty_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<HostfullyRealtyRevision>
}

/** on_conflict condition type for table "hostfully_realty_revision" */
export type HostfullyRealtyRevisionOnConflict = {
  readonly constraint: HostfullyRealtyRevisionConstraint
  readonly update_columns?: ReadonlyArray<HostfullyRealtyRevisionUpdateColumn>
  readonly where?: Maybe<HostfullyRealtyRevisionBoolExp>
}

/** Ordering options when selecting data from "hostfully_realty_revision". */
export type HostfullyRealtyRevisionOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly import_ts?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: hostfully_realty_revision */
export type HostfullyRealtyRevisionPkColumnsInput = {
  readonly hostfully_id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type HostfullyRealtyRevisionPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "hostfully_realty_revision" */
export enum HostfullyRealtyRevisionSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

/** input type for updating data in table "hostfully_realty_revision" */
export type HostfullyRealtyRevisionSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type HostfullyRealtyRevisionStddevFields = {
  readonly __typename?: "hostfully_realty_revision_stddev_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_pop on columns */
export type HostfullyRealtyRevisionStddevPopFields = {
  readonly __typename?: "hostfully_realty_revision_stddev_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_samp on columns */
export type HostfullyRealtyRevisionStddevSampFields = {
  readonly __typename?: "hostfully_realty_revision_stddev_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Streaming cursor of the table "hostfully_realty_revision" */
export type HostfullyRealtyRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: HostfullyRealtyRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type HostfullyRealtyRevisionStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type HostfullyRealtyRevisionSumFields = {
  readonly __typename?: "hostfully_realty_revision_sum_fields"
  readonly revision?: Maybe<Scalars["Int"]>
}

/** update columns of table "hostfully_realty_revision" */
export enum HostfullyRealtyRevisionUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

export type HostfullyRealtyRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<HostfullyRealtyRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<HostfullyRealtyRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<HostfullyRealtyRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<HostfullyRealtyRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<HostfullyRealtyRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<HostfullyRealtyRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<HostfullyRealtyRevisionSetInput>
  readonly where: HostfullyRealtyRevisionBoolExp
}

/** aggregate var_pop on columns */
export type HostfullyRealtyRevisionVarPopFields = {
  readonly __typename?: "hostfully_realty_revision_var_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate var_samp on columns */
export type HostfullyRealtyRevisionVarSampFields = {
  readonly __typename?: "hostfully_realty_revision_var_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate variance on columns */
export type HostfullyRealtyRevisionVarianceFields = {
  readonly __typename?: "hostfully_realty_revision_variance_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** select columns of table "hostfully_realty" */
export enum HostfullyRealtySelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
}

/** input type for updating data in table "hostfully_realty" */
export type HostfullyRealtySetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** Streaming cursor of the table "hostfully_realty" */
export type HostfullyRealtyStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: HostfullyRealtyStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type HostfullyRealtyStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly import_ts?: Maybe<Scalars["timestamptz"]>
}

/** update columns of table "hostfully_realty" */
export enum HostfullyRealtyUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  ImportTs = "import_ts",
}

export type HostfullyRealtyUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<HostfullyRealtyAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<HostfullyRealtyDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<HostfullyRealtyDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<HostfullyRealtyDeleteKeyInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<HostfullyRealtyPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<HostfullyRealtySetInput>
  readonly where: HostfullyRealtyBoolExp
}

/** Tracks how many refreshes have been run in a certain time frame. The time frame is defined by Jooptick Ignite. Not accessible to the frontend. */
export type ImportRefreshHistory = {
  readonly __typename?: "import_refresh_history"
  /** An object relationship */
  readonly import_request?: Maybe<ImportRequest>
  readonly kooptian_id: Scalars["uuid"]
  readonly vendor: Scalars["String"]
  readonly vendor_key: Scalars["String"]
  readonly when_acknowledged_cumulative: Scalars["_int8"]
}

/** aggregated selection of "import_refresh_history" */
export type ImportRefreshHistoryAggregate = {
  readonly __typename?: "import_refresh_history_aggregate"
  readonly aggregate?: Maybe<ImportRefreshHistoryAggregateFields>
  readonly nodes: ReadonlyArray<ImportRefreshHistory>
}

/** aggregate fields of "import_refresh_history" */
export type ImportRefreshHistoryAggregateFields = {
  readonly __typename?: "import_refresh_history_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<ImportRefreshHistoryMaxFields>
  readonly min?: Maybe<ImportRefreshHistoryMinFields>
}

/** aggregate fields of "import_refresh_history" */
export type ImportRefreshHistoryAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<ImportRefreshHistorySelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** Boolean expression to filter rows from the table "import_refresh_history". All fields are combined with a logical 'AND'. */
export type ImportRefreshHistoryBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<ImportRefreshHistoryBoolExp>>
  readonly _not?: Maybe<ImportRefreshHistoryBoolExp>
  readonly _or?: Maybe<ReadonlyArray<ImportRefreshHistoryBoolExp>>
  readonly import_request?: Maybe<ImportRequestBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly vendor?: Maybe<StringComparisonExp>
  readonly vendor_key?: Maybe<StringComparisonExp>
  readonly when_acknowledged_cumulative?: Maybe<Int8ComparisonExp>
}

/** unique or primary key constraints on table "import_refresh_history" */
export enum ImportRefreshHistoryConstraint {
  /** unique or primary key constraint on columns "vendor_key", "vendor", "kooptian_id" */
  ImportRefreshHistoryPkey = "import_refresh_history_pkey",
}

/** input type for inserting data into table "import_refresh_history" */
export type ImportRefreshHistoryInsertInput = {
  readonly import_request?: Maybe<ImportRequestObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly when_acknowledged_cumulative?: Maybe<Scalars["_int8"]>
}

/** aggregate max on columns */
export type ImportRefreshHistoryMaxFields = {
  readonly __typename?: "import_refresh_history_max_fields"
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
}

/** aggregate min on columns */
export type ImportRefreshHistoryMinFields = {
  readonly __typename?: "import_refresh_history_min_fields"
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
}

/** response of any mutation on the table "import_refresh_history" */
export type ImportRefreshHistoryMutationResponse = {
  readonly __typename?: "import_refresh_history_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<ImportRefreshHistory>
}

/** on_conflict condition type for table "import_refresh_history" */
export type ImportRefreshHistoryOnConflict = {
  readonly constraint: ImportRefreshHistoryConstraint
  readonly update_columns?: ReadonlyArray<ImportRefreshHistoryUpdateColumn>
  readonly where?: Maybe<ImportRefreshHistoryBoolExp>
}

/** Ordering options when selecting data from "import_refresh_history". */
export type ImportRefreshHistoryOrderBy = {
  readonly import_request?: Maybe<ImportRequestOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
  readonly vendor_key?: Maybe<OrderBy>
  readonly when_acknowledged_cumulative?: Maybe<OrderBy>
}

/** primary key columns input for table: import_refresh_history */
export type ImportRefreshHistoryPkColumnsInput = {
  readonly kooptian_id: Scalars["uuid"]
  readonly vendor: Scalars["String"]
  readonly vendor_key: Scalars["String"]
}

/** select columns of table "import_refresh_history" */
export enum ImportRefreshHistorySelectColumn {
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
  /** column name */
  WhenAcknowledgedCumulative = "when_acknowledged_cumulative",
}

/** input type for updating data in table "import_refresh_history" */
export type ImportRefreshHistorySetInput = {
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly when_acknowledged_cumulative?: Maybe<Scalars["_int8"]>
}

/** Streaming cursor of the table "import_refresh_history" */
export type ImportRefreshHistoryStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: ImportRefreshHistoryStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type ImportRefreshHistoryStreamCursorValueInput = {
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly when_acknowledged_cumulative?: Maybe<Scalars["_int8"]>
}

/** update columns of table "import_refresh_history" */
export enum ImportRefreshHistoryUpdateColumn {
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
  /** column name */
  WhenAcknowledgedCumulative = "when_acknowledged_cumulative",
}

export type ImportRefreshHistoryUpdates = {
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<ImportRefreshHistorySetInput>
  readonly where: ImportRefreshHistoryBoolExp
}

/** One-off refresh requests initiated by the Kooptian. The database enforces that only one refresh request exists at a time for each Kooptian. It also enforces that only one refresh request exists at a time for each API key. The frontend can only create and delete requests and can specify only certain columns, namely, those necessary to identify which integration to refresh. It is the frontend's responsibility to work around the database's one-request-at-a-time requirement, deleting a past request in order to create a new one, as necessary, if a past request exists. The backend is responsible for updating columns in this table as feedback to the frontend and for rejecting the request if there have been too many imports too recently. Note: the Kooptian is *not* permitted by Hasura to delete a request if the backend hasn't yet marked it as terminated. */
export type ImportRefreshRequest = {
  readonly __typename?: "import_refresh_request"
  readonly deadline?: Maybe<Scalars["timestamptz"]>
  readonly did_succeed: Scalars["Boolean"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly import_request?: Maybe<ImportRequest>
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptian_id: Scalars["uuid"]
  readonly needs_resurrection: Scalars["Boolean"]
  readonly rejection_remark?: Maybe<Scalars["String"]>
  readonly requested_by_ignite: Scalars["Boolean"]
  readonly vendor: Scalars["String"]
  readonly vendor_key: Scalars["String"]
  readonly when_acknowledged?: Maybe<Scalars["timestamptz"]>
  readonly when_requested: Scalars["timestamptz"]
  readonly when_terminated?: Maybe<Scalars["timestamptz"]>
}

/** aggregated selection of "import_refresh_request" */
export type ImportRefreshRequestAggregate = {
  readonly __typename?: "import_refresh_request_aggregate"
  readonly aggregate?: Maybe<ImportRefreshRequestAggregateFields>
  readonly nodes: ReadonlyArray<ImportRefreshRequest>
}

/** aggregate fields of "import_refresh_request" */
export type ImportRefreshRequestAggregateFields = {
  readonly __typename?: "import_refresh_request_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<ImportRefreshRequestMaxFields>
  readonly min?: Maybe<ImportRefreshRequestMinFields>
}

/** aggregate fields of "import_refresh_request" */
export type ImportRefreshRequestAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<ImportRefreshRequestSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** Boolean expression to filter rows from the table "import_refresh_request". All fields are combined with a logical 'AND'. */
export type ImportRefreshRequestBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<ImportRefreshRequestBoolExp>>
  readonly _not?: Maybe<ImportRefreshRequestBoolExp>
  readonly _or?: Maybe<ReadonlyArray<ImportRefreshRequestBoolExp>>
  readonly deadline?: Maybe<TimestamptzComparisonExp>
  readonly did_succeed?: Maybe<BooleanComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly import_request?: Maybe<ImportRequestBoolExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly needs_resurrection?: Maybe<BooleanComparisonExp>
  readonly rejection_remark?: Maybe<StringComparisonExp>
  readonly requested_by_ignite?: Maybe<BooleanComparisonExp>
  readonly vendor?: Maybe<StringComparisonExp>
  readonly vendor_key?: Maybe<StringComparisonExp>
  readonly when_acknowledged?: Maybe<TimestamptzComparisonExp>
  readonly when_requested?: Maybe<TimestamptzComparisonExp>
  readonly when_terminated?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "import_refresh_request" */
export enum ImportRefreshRequestConstraint {
  /** unique or primary key constraint on columns "kooptian_id" */
  ImportRefreshRequestKooptianIdKey = "import_refresh_request_kooptian_id_key",
  /** unique or primary key constraint on columns "id" */
  ImportRefreshRequestPkey = "import_refresh_request_pkey",
  /** unique or primary key constraint on columns "vendor_key", "vendor" */
  ImportRefreshRequestVendorVendorKeyKey = "import_refresh_request_vendor_vendor_key_key",
}

/** input type for inserting data into table "import_refresh_request" */
export type ImportRefreshRequestInsertInput = {
  readonly deadline?: Maybe<Scalars["timestamptz"]>
  readonly did_succeed?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly import_request?: Maybe<ImportRequestObjRelInsertInput>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly needs_resurrection?: Maybe<Scalars["Boolean"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  readonly requested_by_ignite?: Maybe<Scalars["Boolean"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly when_acknowledged?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_terminated?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type ImportRefreshRequestMaxFields = {
  readonly __typename?: "import_refresh_request_max_fields"
  readonly deadline?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly when_acknowledged?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_terminated?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type ImportRefreshRequestMinFields = {
  readonly __typename?: "import_refresh_request_min_fields"
  readonly deadline?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly when_acknowledged?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_terminated?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "import_refresh_request" */
export type ImportRefreshRequestMutationResponse = {
  readonly __typename?: "import_refresh_request_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<ImportRefreshRequest>
}

/** on_conflict condition type for table "import_refresh_request" */
export type ImportRefreshRequestOnConflict = {
  readonly constraint: ImportRefreshRequestConstraint
  readonly update_columns?: ReadonlyArray<ImportRefreshRequestUpdateColumn>
  readonly where?: Maybe<ImportRefreshRequestBoolExp>
}

/** Ordering options when selecting data from "import_refresh_request". */
export type ImportRefreshRequestOrderBy = {
  readonly deadline?: Maybe<OrderBy>
  readonly did_succeed?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly import_request?: Maybe<ImportRequestOrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly needs_resurrection?: Maybe<OrderBy>
  readonly rejection_remark?: Maybe<OrderBy>
  readonly requested_by_ignite?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
  readonly vendor_key?: Maybe<OrderBy>
  readonly when_acknowledged?: Maybe<OrderBy>
  readonly when_requested?: Maybe<OrderBy>
  readonly when_terminated?: Maybe<OrderBy>
}

/** primary key columns input for table: import_refresh_request */
export type ImportRefreshRequestPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** select columns of table "import_refresh_request" */
export enum ImportRefreshRequestSelectColumn {
  /** column name */
  Deadline = "deadline",
  /** column name */
  DidSucceed = "did_succeed",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  NeedsResurrection = "needs_resurrection",
  /** column name */
  RejectionRemark = "rejection_remark",
  /** column name */
  RequestedByIgnite = "requested_by_ignite",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
  /** column name */
  WhenAcknowledged = "when_acknowledged",
  /** column name */
  WhenRequested = "when_requested",
  /** column name */
  WhenTerminated = "when_terminated",
}

/** input type for updating data in table "import_refresh_request" */
export type ImportRefreshRequestSetInput = {
  readonly deadline?: Maybe<Scalars["timestamptz"]>
  readonly did_succeed?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly needs_resurrection?: Maybe<Scalars["Boolean"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  readonly requested_by_ignite?: Maybe<Scalars["Boolean"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly when_acknowledged?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_terminated?: Maybe<Scalars["timestamptz"]>
}

/** Streaming cursor of the table "import_refresh_request" */
export type ImportRefreshRequestStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: ImportRefreshRequestStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type ImportRefreshRequestStreamCursorValueInput = {
  readonly deadline?: Maybe<Scalars["timestamptz"]>
  readonly did_succeed?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly needs_resurrection?: Maybe<Scalars["Boolean"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  readonly requested_by_ignite?: Maybe<Scalars["Boolean"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly when_acknowledged?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_terminated?: Maybe<Scalars["timestamptz"]>
}

/** update columns of table "import_refresh_request" */
export enum ImportRefreshRequestUpdateColumn {
  /** column name */
  Deadline = "deadline",
  /** column name */
  DidSucceed = "did_succeed",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  NeedsResurrection = "needs_resurrection",
  /** column name */
  RejectionRemark = "rejection_remark",
  /** column name */
  RequestedByIgnite = "requested_by_ignite",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
  /** column name */
  WhenAcknowledged = "when_acknowledged",
  /** column name */
  WhenRequested = "when_requested",
  /** column name */
  WhenTerminated = "when_terminated",
}

export type ImportRefreshRequestUpdates = {
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<ImportRefreshRequestSetInput>
  readonly where: ImportRefreshRequestBoolExp
}

/** a data import request made by a Kooptian. There is no revision history for this table because requests should barely ever change. Only the frontend inserts into this table and only the backend updates a request's status. A request's status is the only part of this table that updates. */
export type ImportRequest = {
  readonly __typename?: "import_request"
  readonly created_ts: Scalars["timestamptz"]
  readonly ever_succeeded: Scalars["Boolean"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptian_id: Scalars["uuid"]
  /** The most recent attempt at importing data for *this user*. Different from vendor_state's identically named column, which refers to the most recent attempt to refresh data from the vendor. */
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_succeeded: Scalars["Boolean"]
  readonly most_recent_summary?: Maybe<Scalars["jsonb"]>
  readonly most_recent_terminated: Scalars["Boolean"]
  readonly most_recent_update_ts: Scalars["timestamptz"]
  readonly past_failures: Scalars["jsonb"]
  readonly vendor: Scalars["String"]
  /** An object relationship */
  readonly vendor_import_state?: Maybe<VendorImportState>
  readonly vendor_key: Scalars["String"]
  readonly version: Scalars["Int"]
}

/** a data import request made by a Kooptian. There is no revision history for this table because requests should barely ever change. Only the frontend inserts into this table and only the backend updates a request's status. A request's status is the only part of this table that updates. */
export type ImportRequestMostRecentSummaryArgs = {
  path?: Maybe<Scalars["String"]>
}

/** a data import request made by a Kooptian. There is no revision history for this table because requests should barely ever change. Only the frontend inserts into this table and only the backend updates a request's status. A request's status is the only part of this table that updates. */
export type ImportRequestPastFailuresArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "import_request" */
export type ImportRequestAggregate = {
  readonly __typename?: "import_request_aggregate"
  readonly aggregate?: Maybe<ImportRequestAggregateFields>
  readonly nodes: ReadonlyArray<ImportRequest>
}

/** aggregate fields of "import_request" */
export type ImportRequestAggregateFields = {
  readonly __typename?: "import_request_aggregate_fields"
  readonly avg?: Maybe<ImportRequestAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<ImportRequestMaxFields>
  readonly min?: Maybe<ImportRequestMinFields>
  readonly stddev?: Maybe<ImportRequestStddevFields>
  readonly stddev_pop?: Maybe<ImportRequestStddevPopFields>
  readonly stddev_samp?: Maybe<ImportRequestStddevSampFields>
  readonly sum?: Maybe<ImportRequestSumFields>
  readonly var_pop?: Maybe<ImportRequestVarPopFields>
  readonly var_samp?: Maybe<ImportRequestVarSampFields>
  readonly variance?: Maybe<ImportRequestVarianceFields>
}

/** aggregate fields of "import_request" */
export type ImportRequestAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "import_request" */
export type ImportRequestAggregateOrderBy = {
  readonly avg?: Maybe<ImportRequestAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<ImportRequestMaxOrderBy>
  readonly min?: Maybe<ImportRequestMinOrderBy>
  readonly stddev?: Maybe<ImportRequestStddevOrderBy>
  readonly stddev_pop?: Maybe<ImportRequestStddevPopOrderBy>
  readonly stddev_samp?: Maybe<ImportRequestStddevSampOrderBy>
  readonly sum?: Maybe<ImportRequestSumOrderBy>
  readonly var_pop?: Maybe<ImportRequestVarPopOrderBy>
  readonly var_samp?: Maybe<ImportRequestVarSampOrderBy>
  readonly variance?: Maybe<ImportRequestVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type ImportRequestAppendInput = {
  readonly most_recent_summary?: Maybe<Scalars["jsonb"]>
  readonly past_failures?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "import_request" */
export type ImportRequestArrRelInsertInput = {
  readonly data: ReadonlyArray<ImportRequestInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<ImportRequestOnConflict>
}

/** aggregate avg on columns */
export type ImportRequestAvgFields = {
  readonly __typename?: "import_request_avg_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "import_request" */
export type ImportRequestAvgOrderBy = {
  readonly version?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "import_request". All fields are combined with a logical 'AND'. */
export type ImportRequestBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<ImportRequestBoolExp>>
  readonly _not?: Maybe<ImportRequestBoolExp>
  readonly _or?: Maybe<ReadonlyArray<ImportRequestBoolExp>>
  readonly created_ts?: Maybe<TimestamptzComparisonExp>
  readonly ever_succeeded?: Maybe<BooleanComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly most_recent_attempt_ts?: Maybe<TimestamptzComparisonExp>
  readonly most_recent_succeeded?: Maybe<BooleanComparisonExp>
  readonly most_recent_summary?: Maybe<JsonbComparisonExp>
  readonly most_recent_terminated?: Maybe<BooleanComparisonExp>
  readonly most_recent_update_ts?: Maybe<TimestamptzComparisonExp>
  readonly past_failures?: Maybe<JsonbComparisonExp>
  readonly vendor?: Maybe<StringComparisonExp>
  readonly vendor_import_state?: Maybe<VendorImportStateBoolExp>
  readonly vendor_key?: Maybe<StringComparisonExp>
  readonly version?: Maybe<IntComparisonExp>
}

/** unique or primary key constraints on table "import_request" */
export enum ImportRequestConstraint {
  /** unique or primary key constraint on columns "vendor_key", "vendor", "kooptian_id" */
  ImportRequestKooptianIdVendorVendorKeyKey = "import_request_kooptian_id_vendor_vendor_key_key",
  /** unique or primary key constraint on columns "id" */
  ImportRequestPkey = "import_request_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type ImportRequestDeleteAtPathInput = {
  readonly most_recent_summary?: Maybe<ReadonlyArray<Scalars["String"]>>
  readonly past_failures?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type ImportRequestDeleteElemInput = {
  readonly most_recent_summary?: Maybe<Scalars["Int"]>
  readonly past_failures?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type ImportRequestDeleteKeyInput = {
  readonly most_recent_summary?: Maybe<Scalars["String"]>
  readonly past_failures?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "import_request" */
export type ImportRequestIncInput = {
  readonly version?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "import_request" */
export type ImportRequestInsertInput = {
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly ever_succeeded?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** The most recent attempt at importing data for *this user*. Different from vendor_state's identically named column, which refers to the most recent attempt to refresh data from the vendor. */
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_succeeded?: Maybe<Scalars["Boolean"]>
  readonly most_recent_summary?: Maybe<Scalars["jsonb"]>
  readonly most_recent_terminated?: Maybe<Scalars["Boolean"]>
  readonly most_recent_update_ts?: Maybe<Scalars["timestamptz"]>
  readonly past_failures?: Maybe<Scalars["jsonb"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_import_state?: Maybe<VendorImportStateObjRelInsertInput>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
}

/** aggregate max on columns */
export type ImportRequestMaxFields = {
  readonly __typename?: "import_request_max_fields"
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** The most recent attempt at importing data for *this user*. Different from vendor_state's identically named column, which refers to the most recent attempt to refresh data from the vendor. */
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_update_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
}

/** order by max() on columns of table "import_request" */
export type ImportRequestMaxOrderBy = {
  readonly created_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  /** The most recent attempt at importing data for *this user*. Different from vendor_state's identically named column, which refers to the most recent attempt to refresh data from the vendor. */
  readonly most_recent_attempt_ts?: Maybe<OrderBy>
  readonly most_recent_update_ts?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
  readonly vendor_key?: Maybe<OrderBy>
  readonly version?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type ImportRequestMinFields = {
  readonly __typename?: "import_request_min_fields"
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** The most recent attempt at importing data for *this user*. Different from vendor_state's identically named column, which refers to the most recent attempt to refresh data from the vendor. */
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_update_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
}

/** order by min() on columns of table "import_request" */
export type ImportRequestMinOrderBy = {
  readonly created_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  /** The most recent attempt at importing data for *this user*. Different from vendor_state's identically named column, which refers to the most recent attempt to refresh data from the vendor. */
  readonly most_recent_attempt_ts?: Maybe<OrderBy>
  readonly most_recent_update_ts?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
  readonly vendor_key?: Maybe<OrderBy>
  readonly version?: Maybe<OrderBy>
}

/** response of any mutation on the table "import_request" */
export type ImportRequestMutationResponse = {
  readonly __typename?: "import_request_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<ImportRequest>
}

/** input type for inserting object relation for remote table "import_request" */
export type ImportRequestObjRelInsertInput = {
  readonly data: ImportRequestInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<ImportRequestOnConflict>
}

/** on_conflict condition type for table "import_request" */
export type ImportRequestOnConflict = {
  readonly constraint: ImportRequestConstraint
  readonly update_columns?: ReadonlyArray<ImportRequestUpdateColumn>
  readonly where?: Maybe<ImportRequestBoolExp>
}

/** Ordering options when selecting data from "import_request". */
export type ImportRequestOrderBy = {
  readonly created_ts?: Maybe<OrderBy>
  readonly ever_succeeded?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly most_recent_attempt_ts?: Maybe<OrderBy>
  readonly most_recent_succeeded?: Maybe<OrderBy>
  readonly most_recent_summary?: Maybe<OrderBy>
  readonly most_recent_terminated?: Maybe<OrderBy>
  readonly most_recent_update_ts?: Maybe<OrderBy>
  readonly past_failures?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
  readonly vendor_import_state?: Maybe<VendorImportStateOrderBy>
  readonly vendor_key?: Maybe<OrderBy>
  readonly version?: Maybe<OrderBy>
}

/** primary key columns input for table: import_request */
export type ImportRequestPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type ImportRequestPrependInput = {
  readonly most_recent_summary?: Maybe<Scalars["jsonb"]>
  readonly past_failures?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "import_request" */
export enum ImportRequestSelectColumn {
  /** column name */
  CreatedTs = "created_ts",
  /** column name */
  EverSucceeded = "ever_succeeded",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  MostRecentAttemptTs = "most_recent_attempt_ts",
  /** column name */
  MostRecentSucceeded = "most_recent_succeeded",
  /** column name */
  MostRecentSummary = "most_recent_summary",
  /** column name */
  MostRecentTerminated = "most_recent_terminated",
  /** column name */
  MostRecentUpdateTs = "most_recent_update_ts",
  /** column name */
  PastFailures = "past_failures",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
  /** column name */
  Version = "version",
}

/** input type for updating data in table "import_request" */
export type ImportRequestSetInput = {
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly ever_succeeded?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** The most recent attempt at importing data for *this user*. Different from vendor_state's identically named column, which refers to the most recent attempt to refresh data from the vendor. */
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_succeeded?: Maybe<Scalars["Boolean"]>
  readonly most_recent_summary?: Maybe<Scalars["jsonb"]>
  readonly most_recent_terminated?: Maybe<Scalars["Boolean"]>
  readonly most_recent_update_ts?: Maybe<Scalars["timestamptz"]>
  readonly past_failures?: Maybe<Scalars["jsonb"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
}

/** aggregate stddev on columns */
export type ImportRequestStddevFields = {
  readonly __typename?: "import_request_stddev_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "import_request" */
export type ImportRequestStddevOrderBy = {
  readonly version?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type ImportRequestStddevPopFields = {
  readonly __typename?: "import_request_stddev_pop_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "import_request" */
export type ImportRequestStddevPopOrderBy = {
  readonly version?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type ImportRequestStddevSampFields = {
  readonly __typename?: "import_request_stddev_samp_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "import_request" */
export type ImportRequestStddevSampOrderBy = {
  readonly version?: Maybe<OrderBy>
}

/** Streaming cursor of the table "import_request" */
export type ImportRequestStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: ImportRequestStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type ImportRequestStreamCursorValueInput = {
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly ever_succeeded?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** The most recent attempt at importing data for *this user*. Different from vendor_state's identically named column, which refers to the most recent attempt to refresh data from the vendor. */
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_succeeded?: Maybe<Scalars["Boolean"]>
  readonly most_recent_summary?: Maybe<Scalars["jsonb"]>
  readonly most_recent_terminated?: Maybe<Scalars["Boolean"]>
  readonly most_recent_update_ts?: Maybe<Scalars["timestamptz"]>
  readonly past_failures?: Maybe<Scalars["jsonb"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
}

/** aggregate sum on columns */
export type ImportRequestSumFields = {
  readonly __typename?: "import_request_sum_fields"
  readonly version?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "import_request" */
export type ImportRequestSumOrderBy = {
  readonly version?: Maybe<OrderBy>
}

/** update columns of table "import_request" */
export enum ImportRequestUpdateColumn {
  /** column name */
  CreatedTs = "created_ts",
  /** column name */
  EverSucceeded = "ever_succeeded",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  MostRecentAttemptTs = "most_recent_attempt_ts",
  /** column name */
  MostRecentSucceeded = "most_recent_succeeded",
  /** column name */
  MostRecentSummary = "most_recent_summary",
  /** column name */
  MostRecentTerminated = "most_recent_terminated",
  /** column name */
  MostRecentUpdateTs = "most_recent_update_ts",
  /** column name */
  PastFailures = "past_failures",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
  /** column name */
  Version = "version",
}

export type ImportRequestUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<ImportRequestAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<ImportRequestDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<ImportRequestDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<ImportRequestDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<ImportRequestIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<ImportRequestPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<ImportRequestSetInput>
  readonly where: ImportRequestBoolExp
}

/** aggregate var_pop on columns */
export type ImportRequestVarPopFields = {
  readonly __typename?: "import_request_var_pop_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "import_request" */
export type ImportRequestVarPopOrderBy = {
  readonly version?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type ImportRequestVarSampFields = {
  readonly __typename?: "import_request_var_samp_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "import_request" */
export type ImportRequestVarSampOrderBy = {
  readonly version?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type ImportRequestVarianceFields = {
  readonly __typename?: "import_request_variance_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "import_request" */
export type ImportRequestVarianceOrderBy = {
  readonly version?: Maybe<OrderBy>
}

/** an invoice for a client */
export type Invoice = {
  readonly __typename?: "invoice"
  readonly archived: Scalars["Boolean"]
  readonly client_id: Scalars["uuid"]
  /** An object relationship */
  readonly client_latest: Client
  readonly client_revision: Scalars["Int"]
  /** An object relationship */
  readonly client_version?: Maybe<ClientRevision>
  readonly date: Scalars["timestamptz"]
  readonly default_booking_valuation_id: Scalars["uuid"]
  readonly default_booking_valuation_revision: Scalars["Int"]
  /** An object relationship */
  readonly default_booking_valuation_version?: Maybe<BookingValuationRevision>
  readonly deleted: Scalars["Boolean"]
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly invoice_activities: ReadonlyArray<InvoiceActivity>
  /** An aggregate relationship */
  readonly invoice_activities_aggregate: InvoiceActivityAggregate
  /** An array relationship */
  readonly invoice_bookings: ReadonlyArray<InvoiceBooking>
  /** An aggregate relationship */
  readonly invoice_bookings_aggregate: InvoiceBookingAggregate
  /** An array relationship */
  readonly invoice_emails: ReadonlyArray<InvoiceEmail>
  /** An aggregate relationship */
  readonly invoice_emails_aggregate: InvoiceEmailAggregate
  /** An array relationship */
  readonly invoice_revisions: ReadonlyArray<InvoiceRevision>
  /** An aggregate relationship */
  readonly invoice_revisions_aggregate: InvoiceRevisionAggregate
  readonly invoice_valuation_id: Scalars["uuid"]
  readonly invoice_valuation_revision: Scalars["Int"]
  /** An object relationship */
  readonly invoice_valuation_version?: Maybe<InvoiceValuationRevision>
  readonly name: Scalars["String"]
}

/** an invoice for a client */
export type InvoiceInvoiceActivitiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

/** an invoice for a client */
export type InvoiceInvoiceActivitiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

/** an invoice for a client */
export type InvoiceInvoiceBookingsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

/** an invoice for a client */
export type InvoiceInvoiceBookingsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

/** an invoice for a client */
export type InvoiceInvoiceEmailsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceEmailOrderBy>>
  where?: Maybe<InvoiceEmailBoolExp>
}

/** an invoice for a client */
export type InvoiceInvoiceEmailsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceEmailOrderBy>>
  where?: Maybe<InvoiceEmailBoolExp>
}

/** an invoice for a client */
export type InvoiceInvoiceRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceRevisionOrderBy>>
  where?: Maybe<InvoiceRevisionBoolExp>
}

/** an invoice for a client */
export type InvoiceInvoiceRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceRevisionOrderBy>>
  where?: Maybe<InvoiceRevisionBoolExp>
}

/** the activity or activities that an invoice has included */
export type InvoiceActivity = {
  readonly __typename?: "invoice_activity"
  /** An object relationship */
  readonly activity: Activity
  /** An object relationship */
  readonly activityRevisionByActivityIdActivityRevision?: Maybe<ActivityRevision>
  readonly activity_id: Scalars["uuid"]
  readonly activity_revision: Scalars["Int"]
  readonly deleted_from_invoice: Scalars["Boolean"]
  readonly happened_ts: Scalars["timestamptz"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice: Invoice
  /** An array relationship */
  readonly invoice_activity_revisions: ReadonlyArray<InvoiceActivityRevision>
  /** An aggregate relationship */
  readonly invoice_activity_revisions_aggregate: InvoiceActivityRevisionAggregate
  readonly invoice_id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice_revision?: Maybe<InvoiceRevision>
  readonly realty_id: Scalars["uuid"]
  readonly realty_revision: Scalars["Int"]
  /** An object relationship */
  readonly realty_version?: Maybe<RealtyRevision>
  readonly starting_at_invoice_revision: Scalars["Int"]
}

/** the activity or activities that an invoice has included */
export type InvoiceActivityInvoiceActivityRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityRevisionOrderBy>>
  where?: Maybe<InvoiceActivityRevisionBoolExp>
}

/** the activity or activities that an invoice has included */
export type InvoiceActivityInvoiceActivityRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityRevisionOrderBy>>
  where?: Maybe<InvoiceActivityRevisionBoolExp>
}

/** aggregated selection of "invoice_activity" */
export type InvoiceActivityAggregate = {
  readonly __typename?: "invoice_activity_aggregate"
  readonly aggregate?: Maybe<InvoiceActivityAggregateFields>
  readonly nodes: ReadonlyArray<InvoiceActivity>
}

/** aggregate fields of "invoice_activity" */
export type InvoiceActivityAggregateFields = {
  readonly __typename?: "invoice_activity_aggregate_fields"
  readonly avg?: Maybe<InvoiceActivityAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceActivityMaxFields>
  readonly min?: Maybe<InvoiceActivityMinFields>
  readonly stddev?: Maybe<InvoiceActivityStddevFields>
  readonly stddev_pop?: Maybe<InvoiceActivityStddevPopFields>
  readonly stddev_samp?: Maybe<InvoiceActivityStddevSampFields>
  readonly sum?: Maybe<InvoiceActivitySumFields>
  readonly var_pop?: Maybe<InvoiceActivityVarPopFields>
  readonly var_samp?: Maybe<InvoiceActivityVarSampFields>
  readonly variance?: Maybe<InvoiceActivityVarianceFields>
}

/** aggregate fields of "invoice_activity" */
export type InvoiceActivityAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice_activity" */
export type InvoiceActivityAggregateOrderBy = {
  readonly avg?: Maybe<InvoiceActivityAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceActivityMaxOrderBy>
  readonly min?: Maybe<InvoiceActivityMinOrderBy>
  readonly stddev?: Maybe<InvoiceActivityStddevOrderBy>
  readonly stddev_pop?: Maybe<InvoiceActivityStddevPopOrderBy>
  readonly stddev_samp?: Maybe<InvoiceActivityStddevSampOrderBy>
  readonly sum?: Maybe<InvoiceActivitySumOrderBy>
  readonly var_pop?: Maybe<InvoiceActivityVarPopOrderBy>
  readonly var_samp?: Maybe<InvoiceActivityVarSampOrderBy>
  readonly variance?: Maybe<InvoiceActivityVarianceOrderBy>
}

/** input type for inserting array relation for remote table "invoice_activity" */
export type InvoiceActivityArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceActivityInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceActivityOnConflict>
}

/** aggregate avg on columns */
export type InvoiceActivityAvgFields = {
  readonly __typename?: "invoice_activity_avg_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "invoice_activity" */
export type InvoiceActivityAvgOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "invoice_activity". All fields are combined with a logical 'AND'. */
export type InvoiceActivityBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceActivityBoolExp>>
  readonly _not?: Maybe<InvoiceActivityBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceActivityBoolExp>>
  readonly activity?: Maybe<ActivityBoolExp>
  readonly activityRevisionByActivityIdActivityRevision?: Maybe<ActivityRevisionBoolExp>
  readonly activity_id?: Maybe<UuidComparisonExp>
  readonly activity_revision?: Maybe<IntComparisonExp>
  readonly deleted_from_invoice?: Maybe<BooleanComparisonExp>
  readonly happened_ts?: Maybe<TimestamptzComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice?: Maybe<InvoiceBoolExp>
  readonly invoice_activity_revisions?: Maybe<InvoiceActivityRevisionBoolExp>
  readonly invoice_id?: Maybe<UuidComparisonExp>
  readonly invoice_revision?: Maybe<InvoiceRevisionBoolExp>
  readonly realty_id?: Maybe<UuidComparisonExp>
  readonly realty_revision?: Maybe<IntComparisonExp>
  readonly realty_version?: Maybe<RealtyRevisionBoolExp>
  readonly starting_at_invoice_revision?: Maybe<IntComparisonExp>
}

/** unique or primary key constraints on table "invoice_activity" */
export enum InvoiceActivityConstraint {
  /** unique or primary key constraint on columns "id" */
  InvoiceActivityPkey = "invoice_activity_pkey",
}

/** input type for incrementing numeric columns in table "invoice_activity" */
export type InvoiceActivityIncInput = {
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "invoice_activity" */
export type InvoiceActivityInsertInput = {
  readonly activity?: Maybe<ActivityObjRelInsertInput>
  readonly activityRevisionByActivityIdActivityRevision?: Maybe<ActivityRevisionObjRelInsertInput>
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice?: Maybe<InvoiceObjRelInsertInput>
  readonly invoice_activity_revisions?: Maybe<InvoiceActivityRevisionArrRelInsertInput>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly invoice_revision?: Maybe<InvoiceRevisionObjRelInsertInput>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly realty_version?: Maybe<RealtyRevisionObjRelInsertInput>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate max on columns */
export type InvoiceActivityMaxFields = {
  readonly __typename?: "invoice_activity_max_fields"
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by max() on columns of table "invoice_activity" */
export type InvoiceActivityMaxOrderBy = {
  readonly activity_id?: Maybe<OrderBy>
  readonly activity_revision?: Maybe<OrderBy>
  readonly happened_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceActivityMinFields = {
  readonly __typename?: "invoice_activity_min_fields"
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by min() on columns of table "invoice_activity" */
export type InvoiceActivityMinOrderBy = {
  readonly activity_id?: Maybe<OrderBy>
  readonly activity_revision?: Maybe<OrderBy>
  readonly happened_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice_activity" */
export type InvoiceActivityMutationResponse = {
  readonly __typename?: "invoice_activity_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<InvoiceActivity>
}

/** input type for inserting object relation for remote table "invoice_activity" */
export type InvoiceActivityObjRelInsertInput = {
  readonly data: InvoiceActivityInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceActivityOnConflict>
}

/** on_conflict condition type for table "invoice_activity" */
export type InvoiceActivityOnConflict = {
  readonly constraint: InvoiceActivityConstraint
  readonly update_columns?: ReadonlyArray<InvoiceActivityUpdateColumn>
  readonly where?: Maybe<InvoiceActivityBoolExp>
}

/** Ordering options when selecting data from "invoice_activity". */
export type InvoiceActivityOrderBy = {
  readonly activity?: Maybe<ActivityOrderBy>
  readonly activityRevisionByActivityIdActivityRevision?: Maybe<ActivityRevisionOrderBy>
  readonly activity_id?: Maybe<OrderBy>
  readonly activity_revision?: Maybe<OrderBy>
  readonly deleted_from_invoice?: Maybe<OrderBy>
  readonly happened_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice?: Maybe<InvoiceOrderBy>
  readonly invoice_activity_revisions_aggregate?: Maybe<InvoiceActivityRevisionAggregateOrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly invoice_revision?: Maybe<InvoiceRevisionOrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly realty_version?: Maybe<RealtyRevisionOrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice_activity */
export type InvoiceActivityPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** columns and relationships of "invoice_activity_revision" */
export type InvoiceActivityRevision = {
  readonly __typename?: "invoice_activity_revision"
  readonly activity_id: Scalars["uuid"]
  readonly activity_revision: Scalars["Int"]
  readonly deleted_from_invoice: Scalars["Boolean"]
  readonly happened_ts: Scalars["timestamptz"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice?: Maybe<Invoice>
  /** An object relationship */
  readonly invoice_activity: InvoiceActivity
  readonly invoice_id: Scalars["uuid"]
  readonly realty_id: Scalars["uuid"]
  readonly realty_revision: Scalars["Int"]
  /** An object relationship */
  readonly realty_version?: Maybe<RealtyRevision>
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
  readonly starting_at_invoice_revision: Scalars["Int"]
}

/** aggregated selection of "invoice_activity_revision" */
export type InvoiceActivityRevisionAggregate = {
  readonly __typename?: "invoice_activity_revision_aggregate"
  readonly aggregate?: Maybe<InvoiceActivityRevisionAggregateFields>
  readonly nodes: ReadonlyArray<InvoiceActivityRevision>
}

/** aggregate fields of "invoice_activity_revision" */
export type InvoiceActivityRevisionAggregateFields = {
  readonly __typename?: "invoice_activity_revision_aggregate_fields"
  readonly avg?: Maybe<InvoiceActivityRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceActivityRevisionMaxFields>
  readonly min?: Maybe<InvoiceActivityRevisionMinFields>
  readonly stddev?: Maybe<InvoiceActivityRevisionStddevFields>
  readonly stddev_pop?: Maybe<InvoiceActivityRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<InvoiceActivityRevisionStddevSampFields>
  readonly sum?: Maybe<InvoiceActivityRevisionSumFields>
  readonly var_pop?: Maybe<InvoiceActivityRevisionVarPopFields>
  readonly var_samp?: Maybe<InvoiceActivityRevisionVarSampFields>
  readonly variance?: Maybe<InvoiceActivityRevisionVarianceFields>
}

/** aggregate fields of "invoice_activity_revision" */
export type InvoiceActivityRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceActivityRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice_activity_revision" */
export type InvoiceActivityRevisionAggregateOrderBy = {
  readonly avg?: Maybe<InvoiceActivityRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceActivityRevisionMaxOrderBy>
  readonly min?: Maybe<InvoiceActivityRevisionMinOrderBy>
  readonly stddev?: Maybe<InvoiceActivityRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<InvoiceActivityRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<InvoiceActivityRevisionStddevSampOrderBy>
  readonly sum?: Maybe<InvoiceActivityRevisionSumOrderBy>
  readonly var_pop?: Maybe<InvoiceActivityRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<InvoiceActivityRevisionVarSampOrderBy>
  readonly variance?: Maybe<InvoiceActivityRevisionVarianceOrderBy>
}

/** input type for inserting array relation for remote table "invoice_activity_revision" */
export type InvoiceActivityRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceActivityRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceActivityRevisionOnConflict>
}

/** aggregate avg on columns */
export type InvoiceActivityRevisionAvgFields = {
  readonly __typename?: "invoice_activity_revision_avg_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionAvgOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "invoice_activity_revision". All fields are combined with a logical 'AND'. */
export type InvoiceActivityRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceActivityRevisionBoolExp>>
  readonly _not?: Maybe<InvoiceActivityRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceActivityRevisionBoolExp>>
  readonly activity_id?: Maybe<UuidComparisonExp>
  readonly activity_revision?: Maybe<IntComparisonExp>
  readonly deleted_from_invoice?: Maybe<BooleanComparisonExp>
  readonly happened_ts?: Maybe<TimestamptzComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice?: Maybe<InvoiceBoolExp>
  readonly invoice_activity?: Maybe<InvoiceActivityBoolExp>
  readonly invoice_id?: Maybe<UuidComparisonExp>
  readonly realty_id?: Maybe<UuidComparisonExp>
  readonly realty_revision?: Maybe<IntComparisonExp>
  readonly realty_version?: Maybe<RealtyRevisionBoolExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
  readonly starting_at_invoice_revision?: Maybe<IntComparisonExp>
}

/** unique or primary key constraints on table "invoice_activity_revision" */
export enum InvoiceActivityRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  InvoiceActivityRevisionPkey = "invoice_activity_revision_pkey",
}

/** input type for incrementing numeric columns in table "invoice_activity_revision" */
export type InvoiceActivityRevisionIncInput = {
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "invoice_activity_revision" */
export type InvoiceActivityRevisionInsertInput = {
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice?: Maybe<InvoiceObjRelInsertInput>
  readonly invoice_activity?: Maybe<InvoiceActivityObjRelInsertInput>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly realty_version?: Maybe<RealtyRevisionObjRelInsertInput>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate max on columns */
export type InvoiceActivityRevisionMaxFields = {
  readonly __typename?: "invoice_activity_revision_max_fields"
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by max() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionMaxOrderBy = {
  readonly activity_id?: Maybe<OrderBy>
  readonly activity_revision?: Maybe<OrderBy>
  readonly happened_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceActivityRevisionMinFields = {
  readonly __typename?: "invoice_activity_revision_min_fields"
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by min() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionMinOrderBy = {
  readonly activity_id?: Maybe<OrderBy>
  readonly activity_revision?: Maybe<OrderBy>
  readonly happened_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice_activity_revision" */
export type InvoiceActivityRevisionMutationResponse = {
  readonly __typename?: "invoice_activity_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<InvoiceActivityRevision>
}

/** on_conflict condition type for table "invoice_activity_revision" */
export type InvoiceActivityRevisionOnConflict = {
  readonly constraint: InvoiceActivityRevisionConstraint
  readonly update_columns?: ReadonlyArray<InvoiceActivityRevisionUpdateColumn>
  readonly where?: Maybe<InvoiceActivityRevisionBoolExp>
}

/** Ordering options when selecting data from "invoice_activity_revision". */
export type InvoiceActivityRevisionOrderBy = {
  readonly activity_id?: Maybe<OrderBy>
  readonly activity_revision?: Maybe<OrderBy>
  readonly deleted_from_invoice?: Maybe<OrderBy>
  readonly happened_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice?: Maybe<InvoiceOrderBy>
  readonly invoice_activity?: Maybe<InvoiceActivityOrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly realty_id?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly realty_version?: Maybe<RealtyRevisionOrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice_activity_revision */
export type InvoiceActivityRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** select columns of table "invoice_activity_revision" */
export enum InvoiceActivityRevisionSelectColumn {
  /** column name */
  ActivityId = "activity_id",
  /** column name */
  ActivityRevision = "activity_revision",
  /** column name */
  DeletedFromInvoice = "deleted_from_invoice",
  /** column name */
  HappenedTs = "happened_ts",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  RealtyRevision = "realty_revision",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  StartingAtInvoiceRevision = "starting_at_invoice_revision",
}

/** input type for updating data in table "invoice_activity_revision" */
export type InvoiceActivityRevisionSetInput = {
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate stddev on columns */
export type InvoiceActivityRevisionStddevFields = {
  readonly __typename?: "invoice_activity_revision_stddev_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionStddevOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type InvoiceActivityRevisionStddevPopFields = {
  readonly __typename?: "invoice_activity_revision_stddev_pop_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionStddevPopOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type InvoiceActivityRevisionStddevSampFields = {
  readonly __typename?: "invoice_activity_revision_stddev_samp_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionStddevSampOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "invoice_activity_revision" */
export type InvoiceActivityRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceActivityRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceActivityRevisionStreamCursorValueInput = {
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate sum on columns */
export type InvoiceActivityRevisionSumFields = {
  readonly __typename?: "invoice_activity_revision_sum_fields"
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionSumOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** update columns of table "invoice_activity_revision" */
export enum InvoiceActivityRevisionUpdateColumn {
  /** column name */
  ActivityId = "activity_id",
  /** column name */
  ActivityRevision = "activity_revision",
  /** column name */
  DeletedFromInvoice = "deleted_from_invoice",
  /** column name */
  HappenedTs = "happened_ts",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  RealtyRevision = "realty_revision",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  StartingAtInvoiceRevision = "starting_at_invoice_revision",
}

export type InvoiceActivityRevisionUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<InvoiceActivityRevisionIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceActivityRevisionSetInput>
  readonly where: InvoiceActivityRevisionBoolExp
}

/** aggregate var_pop on columns */
export type InvoiceActivityRevisionVarPopFields = {
  readonly __typename?: "invoice_activity_revision_var_pop_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionVarPopOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type InvoiceActivityRevisionVarSampFields = {
  readonly __typename?: "invoice_activity_revision_var_samp_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionVarSampOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type InvoiceActivityRevisionVarianceFields = {
  readonly __typename?: "invoice_activity_revision_variance_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "invoice_activity_revision" */
export type InvoiceActivityRevisionVarianceOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** select columns of table "invoice_activity" */
export enum InvoiceActivitySelectColumn {
  /** column name */
  ActivityId = "activity_id",
  /** column name */
  ActivityRevision = "activity_revision",
  /** column name */
  DeletedFromInvoice = "deleted_from_invoice",
  /** column name */
  HappenedTs = "happened_ts",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  RealtyRevision = "realty_revision",
  /** column name */
  StartingAtInvoiceRevision = "starting_at_invoice_revision",
}

/** input type for updating data in table "invoice_activity" */
export type InvoiceActivitySetInput = {
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate stddev on columns */
export type InvoiceActivityStddevFields = {
  readonly __typename?: "invoice_activity_stddev_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "invoice_activity" */
export type InvoiceActivityStddevOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type InvoiceActivityStddevPopFields = {
  readonly __typename?: "invoice_activity_stddev_pop_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "invoice_activity" */
export type InvoiceActivityStddevPopOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type InvoiceActivityStddevSampFields = {
  readonly __typename?: "invoice_activity_stddev_samp_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "invoice_activity" */
export type InvoiceActivityStddevSampOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "invoice_activity" */
export type InvoiceActivityStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceActivityStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceActivityStreamCursorValueInput = {
  readonly activity_id?: Maybe<Scalars["uuid"]>
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly happened_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly realty_id?: Maybe<Scalars["uuid"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate sum on columns */
export type InvoiceActivitySumFields = {
  readonly __typename?: "invoice_activity_sum_fields"
  readonly activity_revision?: Maybe<Scalars["Int"]>
  readonly realty_revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "invoice_activity" */
export type InvoiceActivitySumOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** update columns of table "invoice_activity" */
export enum InvoiceActivityUpdateColumn {
  /** column name */
  ActivityId = "activity_id",
  /** column name */
  ActivityRevision = "activity_revision",
  /** column name */
  DeletedFromInvoice = "deleted_from_invoice",
  /** column name */
  HappenedTs = "happened_ts",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  RealtyId = "realty_id",
  /** column name */
  RealtyRevision = "realty_revision",
  /** column name */
  StartingAtInvoiceRevision = "starting_at_invoice_revision",
}

export type InvoiceActivityUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<InvoiceActivityIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceActivitySetInput>
  readonly where: InvoiceActivityBoolExp
}

/** aggregate var_pop on columns */
export type InvoiceActivityVarPopFields = {
  readonly __typename?: "invoice_activity_var_pop_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "invoice_activity" */
export type InvoiceActivityVarPopOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type InvoiceActivityVarSampFields = {
  readonly __typename?: "invoice_activity_var_samp_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "invoice_activity" */
export type InvoiceActivityVarSampOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type InvoiceActivityVarianceFields = {
  readonly __typename?: "invoice_activity_variance_fields"
  readonly activity_revision?: Maybe<Scalars["Float"]>
  readonly realty_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "invoice_activity" */
export type InvoiceActivityVarianceOrderBy = {
  readonly activity_revision?: Maybe<OrderBy>
  readonly realty_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregated selection of "invoice" */
export type InvoiceAggregate = {
  readonly __typename?: "invoice_aggregate"
  readonly aggregate?: Maybe<InvoiceAggregateFields>
  readonly nodes: ReadonlyArray<Invoice>
}

/** aggregate fields of "invoice" */
export type InvoiceAggregateFields = {
  readonly __typename?: "invoice_aggregate_fields"
  readonly avg?: Maybe<InvoiceAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceMaxFields>
  readonly min?: Maybe<InvoiceMinFields>
  readonly stddev?: Maybe<InvoiceStddevFields>
  readonly stddev_pop?: Maybe<InvoiceStddevPopFields>
  readonly stddev_samp?: Maybe<InvoiceStddevSampFields>
  readonly sum?: Maybe<InvoiceSumFields>
  readonly var_pop?: Maybe<InvoiceVarPopFields>
  readonly var_samp?: Maybe<InvoiceVarSampFields>
  readonly variance?: Maybe<InvoiceVarianceFields>
}

/** aggregate fields of "invoice" */
export type InvoiceAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice" */
export type InvoiceAggregateOrderBy = {
  readonly avg?: Maybe<InvoiceAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceMaxOrderBy>
  readonly min?: Maybe<InvoiceMinOrderBy>
  readonly stddev?: Maybe<InvoiceStddevOrderBy>
  readonly stddev_pop?: Maybe<InvoiceStddevPopOrderBy>
  readonly stddev_samp?: Maybe<InvoiceStddevSampOrderBy>
  readonly sum?: Maybe<InvoiceSumOrderBy>
  readonly var_pop?: Maybe<InvoiceVarPopOrderBy>
  readonly var_samp?: Maybe<InvoiceVarSampOrderBy>
  readonly variance?: Maybe<InvoiceVarianceOrderBy>
}

/** input type for inserting array relation for remote table "invoice" */
export type InvoiceArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceOnConflict>
}

/** aggregate avg on columns */
export type InvoiceAvgFields = {
  readonly __typename?: "invoice_avg_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "invoice" */
export type InvoiceAvgOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
}

/** the booking(s) that an invoice has included */
export type InvoiceBooking = {
  readonly __typename?: "invoice_booking"
  readonly booking_id: Scalars["uuid"]
  readonly booking_revision: Scalars["Int"]
  readonly booking_valuation_id: Scalars["uuid"]
  readonly booking_valuation_revision: Scalars["Int"]
  /** An object relationship */
  readonly booking_valuation_version?: Maybe<BookingValuationRevision>
  /** An object relationship */
  readonly booking_version?: Maybe<BookingRevision>
  readonly deleted_from_invoice: Scalars["Boolean"]
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly invoice_booking_revisions: ReadonlyArray<InvoiceBookingRevision>
  /** An aggregate relationship */
  readonly invoice_booking_revisions_aggregate: InvoiceBookingRevisionAggregate
  readonly invoice_id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice_version?: Maybe<InvoiceRevision>
  readonly starting_at_invoice_revision: Scalars["Int"]
}

/** the booking(s) that an invoice has included */
export type InvoiceBookingInvoiceBookingRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingRevisionOrderBy>>
  where?: Maybe<InvoiceBookingRevisionBoolExp>
}

/** the booking(s) that an invoice has included */
export type InvoiceBookingInvoiceBookingRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingRevisionOrderBy>>
  where?: Maybe<InvoiceBookingRevisionBoolExp>
}

/** aggregated selection of "invoice_booking" */
export type InvoiceBookingAggregate = {
  readonly __typename?: "invoice_booking_aggregate"
  readonly aggregate?: Maybe<InvoiceBookingAggregateFields>
  readonly nodes: ReadonlyArray<InvoiceBooking>
}

/** aggregate fields of "invoice_booking" */
export type InvoiceBookingAggregateFields = {
  readonly __typename?: "invoice_booking_aggregate_fields"
  readonly avg?: Maybe<InvoiceBookingAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceBookingMaxFields>
  readonly min?: Maybe<InvoiceBookingMinFields>
  readonly stddev?: Maybe<InvoiceBookingStddevFields>
  readonly stddev_pop?: Maybe<InvoiceBookingStddevPopFields>
  readonly stddev_samp?: Maybe<InvoiceBookingStddevSampFields>
  readonly sum?: Maybe<InvoiceBookingSumFields>
  readonly var_pop?: Maybe<InvoiceBookingVarPopFields>
  readonly var_samp?: Maybe<InvoiceBookingVarSampFields>
  readonly variance?: Maybe<InvoiceBookingVarianceFields>
}

/** aggregate fields of "invoice_booking" */
export type InvoiceBookingAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice_booking" */
export type InvoiceBookingAggregateOrderBy = {
  readonly avg?: Maybe<InvoiceBookingAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceBookingMaxOrderBy>
  readonly min?: Maybe<InvoiceBookingMinOrderBy>
  readonly stddev?: Maybe<InvoiceBookingStddevOrderBy>
  readonly stddev_pop?: Maybe<InvoiceBookingStddevPopOrderBy>
  readonly stddev_samp?: Maybe<InvoiceBookingStddevSampOrderBy>
  readonly sum?: Maybe<InvoiceBookingSumOrderBy>
  readonly var_pop?: Maybe<InvoiceBookingVarPopOrderBy>
  readonly var_samp?: Maybe<InvoiceBookingVarSampOrderBy>
  readonly variance?: Maybe<InvoiceBookingVarianceOrderBy>
}

/** input type for inserting array relation for remote table "invoice_booking" */
export type InvoiceBookingArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceBookingInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceBookingOnConflict>
}

/** aggregate avg on columns */
export type InvoiceBookingAvgFields = {
  readonly __typename?: "invoice_booking_avg_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "invoice_booking" */
export type InvoiceBookingAvgOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "invoice_booking". All fields are combined with a logical 'AND'. */
export type InvoiceBookingBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceBookingBoolExp>>
  readonly _not?: Maybe<InvoiceBookingBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceBookingBoolExp>>
  readonly booking_id?: Maybe<UuidComparisonExp>
  readonly booking_revision?: Maybe<IntComparisonExp>
  readonly booking_valuation_id?: Maybe<UuidComparisonExp>
  readonly booking_valuation_revision?: Maybe<IntComparisonExp>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionBoolExp>
  readonly booking_version?: Maybe<BookingRevisionBoolExp>
  readonly deleted_from_invoice?: Maybe<BooleanComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_booking_revisions?: Maybe<InvoiceBookingRevisionBoolExp>
  readonly invoice_id?: Maybe<UuidComparisonExp>
  readonly invoice_version?: Maybe<InvoiceRevisionBoolExp>
  readonly starting_at_invoice_revision?: Maybe<IntComparisonExp>
}

/** unique or primary key constraints on table "invoice_booking" */
export enum InvoiceBookingConstraint {
  /** unique or primary key constraint on columns "invoice_id", "booking_id" */
  InvoiceBookingInvoiceIdBookingIdKey = "invoice_booking_invoice_id_booking_id_key",
  /** unique or primary key constraint on columns "id" */
  InvoiceBookingPkey = "invoice_booking_pkey",
}

/** input type for incrementing numeric columns in table "invoice_booking" */
export type InvoiceBookingIncInput = {
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "invoice_booking" */
export type InvoiceBookingInsertInput = {
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionObjRelInsertInput>
  readonly booking_version?: Maybe<BookingRevisionObjRelInsertInput>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_booking_revisions?: Maybe<InvoiceBookingRevisionArrRelInsertInput>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly invoice_version?: Maybe<InvoiceRevisionObjRelInsertInput>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate max on columns */
export type InvoiceBookingMaxFields = {
  readonly __typename?: "invoice_booking_max_fields"
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by max() on columns of table "invoice_booking" */
export type InvoiceBookingMaxOrderBy = {
  readonly booking_id?: Maybe<OrderBy>
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_id?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceBookingMinFields = {
  readonly __typename?: "invoice_booking_min_fields"
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by min() on columns of table "invoice_booking" */
export type InvoiceBookingMinOrderBy = {
  readonly booking_id?: Maybe<OrderBy>
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_id?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice_booking" */
export type InvoiceBookingMutationResponse = {
  readonly __typename?: "invoice_booking_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<InvoiceBooking>
}

/** input type for inserting object relation for remote table "invoice_booking" */
export type InvoiceBookingObjRelInsertInput = {
  readonly data: InvoiceBookingInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceBookingOnConflict>
}

/** on_conflict condition type for table "invoice_booking" */
export type InvoiceBookingOnConflict = {
  readonly constraint: InvoiceBookingConstraint
  readonly update_columns?: ReadonlyArray<InvoiceBookingUpdateColumn>
  readonly where?: Maybe<InvoiceBookingBoolExp>
}

/** Ordering options when selecting data from "invoice_booking". */
export type InvoiceBookingOrderBy = {
  readonly booking_id?: Maybe<OrderBy>
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_id?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionOrderBy>
  readonly booking_version?: Maybe<BookingRevisionOrderBy>
  readonly deleted_from_invoice?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_booking_revisions_aggregate?: Maybe<InvoiceBookingRevisionAggregateOrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly invoice_version?: Maybe<InvoiceRevisionOrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice_booking */
export type InvoiceBookingPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** columns and relationships of "invoice_booking_revision" */
export type InvoiceBookingRevision = {
  readonly __typename?: "invoice_booking_revision"
  readonly booking_id: Scalars["uuid"]
  readonly booking_revision: Scalars["Int"]
  readonly booking_valuation_id: Scalars["uuid"]
  readonly booking_valuation_revision: Scalars["Int"]
  /** An object relationship */
  readonly booking_valuation_version?: Maybe<BookingValuationRevision>
  /** An object relationship */
  readonly booking_version?: Maybe<BookingRevision>
  readonly deleted_from_invoice: Scalars["Boolean"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice_booking: InvoiceBooking
  readonly invoice_id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice_version?: Maybe<InvoiceRevision>
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
  readonly starting_at_invoice_revision: Scalars["Int"]
}

/** aggregated selection of "invoice_booking_revision" */
export type InvoiceBookingRevisionAggregate = {
  readonly __typename?: "invoice_booking_revision_aggregate"
  readonly aggregate?: Maybe<InvoiceBookingRevisionAggregateFields>
  readonly nodes: ReadonlyArray<InvoiceBookingRevision>
}

/** aggregate fields of "invoice_booking_revision" */
export type InvoiceBookingRevisionAggregateFields = {
  readonly __typename?: "invoice_booking_revision_aggregate_fields"
  readonly avg?: Maybe<InvoiceBookingRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceBookingRevisionMaxFields>
  readonly min?: Maybe<InvoiceBookingRevisionMinFields>
  readonly stddev?: Maybe<InvoiceBookingRevisionStddevFields>
  readonly stddev_pop?: Maybe<InvoiceBookingRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<InvoiceBookingRevisionStddevSampFields>
  readonly sum?: Maybe<InvoiceBookingRevisionSumFields>
  readonly var_pop?: Maybe<InvoiceBookingRevisionVarPopFields>
  readonly var_samp?: Maybe<InvoiceBookingRevisionVarSampFields>
  readonly variance?: Maybe<InvoiceBookingRevisionVarianceFields>
}

/** aggregate fields of "invoice_booking_revision" */
export type InvoiceBookingRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceBookingRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice_booking_revision" */
export type InvoiceBookingRevisionAggregateOrderBy = {
  readonly avg?: Maybe<InvoiceBookingRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceBookingRevisionMaxOrderBy>
  readonly min?: Maybe<InvoiceBookingRevisionMinOrderBy>
  readonly stddev?: Maybe<InvoiceBookingRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<InvoiceBookingRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<InvoiceBookingRevisionStddevSampOrderBy>
  readonly sum?: Maybe<InvoiceBookingRevisionSumOrderBy>
  readonly var_pop?: Maybe<InvoiceBookingRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<InvoiceBookingRevisionVarSampOrderBy>
  readonly variance?: Maybe<InvoiceBookingRevisionVarianceOrderBy>
}

/** input type for inserting array relation for remote table "invoice_booking_revision" */
export type InvoiceBookingRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceBookingRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceBookingRevisionOnConflict>
}

/** aggregate avg on columns */
export type InvoiceBookingRevisionAvgFields = {
  readonly __typename?: "invoice_booking_revision_avg_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionAvgOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "invoice_booking_revision". All fields are combined with a logical 'AND'. */
export type InvoiceBookingRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceBookingRevisionBoolExp>>
  readonly _not?: Maybe<InvoiceBookingRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceBookingRevisionBoolExp>>
  readonly booking_id?: Maybe<UuidComparisonExp>
  readonly booking_revision?: Maybe<IntComparisonExp>
  readonly booking_valuation_id?: Maybe<UuidComparisonExp>
  readonly booking_valuation_revision?: Maybe<IntComparisonExp>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionBoolExp>
  readonly booking_version?: Maybe<BookingRevisionBoolExp>
  readonly deleted_from_invoice?: Maybe<BooleanComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_booking?: Maybe<InvoiceBookingBoolExp>
  readonly invoice_id?: Maybe<UuidComparisonExp>
  readonly invoice_version?: Maybe<InvoiceRevisionBoolExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
  readonly starting_at_invoice_revision?: Maybe<IntComparisonExp>
}

/** unique or primary key constraints on table "invoice_booking_revision" */
export enum InvoiceBookingRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  InvoiceBookingRevisionPkey = "invoice_booking_revision_pkey",
}

/** input type for incrementing numeric columns in table "invoice_booking_revision" */
export type InvoiceBookingRevisionIncInput = {
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "invoice_booking_revision" */
export type InvoiceBookingRevisionInsertInput = {
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionObjRelInsertInput>
  readonly booking_version?: Maybe<BookingRevisionObjRelInsertInput>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_booking?: Maybe<InvoiceBookingObjRelInsertInput>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly invoice_version?: Maybe<InvoiceRevisionObjRelInsertInput>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate max on columns */
export type InvoiceBookingRevisionMaxFields = {
  readonly __typename?: "invoice_booking_revision_max_fields"
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by max() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionMaxOrderBy = {
  readonly booking_id?: Maybe<OrderBy>
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_id?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceBookingRevisionMinFields = {
  readonly __typename?: "invoice_booking_revision_min_fields"
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by min() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionMinOrderBy = {
  readonly booking_id?: Maybe<OrderBy>
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_id?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice_booking_revision" */
export type InvoiceBookingRevisionMutationResponse = {
  readonly __typename?: "invoice_booking_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<InvoiceBookingRevision>
}

/** on_conflict condition type for table "invoice_booking_revision" */
export type InvoiceBookingRevisionOnConflict = {
  readonly constraint: InvoiceBookingRevisionConstraint
  readonly update_columns?: ReadonlyArray<InvoiceBookingRevisionUpdateColumn>
  readonly where?: Maybe<InvoiceBookingRevisionBoolExp>
}

/** Ordering options when selecting data from "invoice_booking_revision". */
export type InvoiceBookingRevisionOrderBy = {
  readonly booking_id?: Maybe<OrderBy>
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_id?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly booking_valuation_version?: Maybe<BookingValuationRevisionOrderBy>
  readonly booking_version?: Maybe<BookingRevisionOrderBy>
  readonly deleted_from_invoice?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_booking?: Maybe<InvoiceBookingOrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly invoice_version?: Maybe<InvoiceRevisionOrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice_booking_revision */
export type InvoiceBookingRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** select columns of table "invoice_booking_revision" */
export enum InvoiceBookingRevisionSelectColumn {
  /** column name */
  BookingId = "booking_id",
  /** column name */
  BookingRevision = "booking_revision",
  /** column name */
  BookingValuationId = "booking_valuation_id",
  /** column name */
  BookingValuationRevision = "booking_valuation_revision",
  /** column name */
  DeletedFromInvoice = "deleted_from_invoice",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  StartingAtInvoiceRevision = "starting_at_invoice_revision",
}

/** input type for updating data in table "invoice_booking_revision" */
export type InvoiceBookingRevisionSetInput = {
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate stddev on columns */
export type InvoiceBookingRevisionStddevFields = {
  readonly __typename?: "invoice_booking_revision_stddev_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionStddevOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type InvoiceBookingRevisionStddevPopFields = {
  readonly __typename?: "invoice_booking_revision_stddev_pop_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionStddevPopOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type InvoiceBookingRevisionStddevSampFields = {
  readonly __typename?: "invoice_booking_revision_stddev_samp_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionStddevSampOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "invoice_booking_revision" */
export type InvoiceBookingRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceBookingRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceBookingRevisionStreamCursorValueInput = {
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate sum on columns */
export type InvoiceBookingRevisionSumFields = {
  readonly __typename?: "invoice_booking_revision_sum_fields"
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionSumOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** update columns of table "invoice_booking_revision" */
export enum InvoiceBookingRevisionUpdateColumn {
  /** column name */
  BookingId = "booking_id",
  /** column name */
  BookingRevision = "booking_revision",
  /** column name */
  BookingValuationId = "booking_valuation_id",
  /** column name */
  BookingValuationRevision = "booking_valuation_revision",
  /** column name */
  DeletedFromInvoice = "deleted_from_invoice",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  StartingAtInvoiceRevision = "starting_at_invoice_revision",
}

export type InvoiceBookingRevisionUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<InvoiceBookingRevisionIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceBookingRevisionSetInput>
  readonly where: InvoiceBookingRevisionBoolExp
}

/** aggregate var_pop on columns */
export type InvoiceBookingRevisionVarPopFields = {
  readonly __typename?: "invoice_booking_revision_var_pop_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionVarPopOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type InvoiceBookingRevisionVarSampFields = {
  readonly __typename?: "invoice_booking_revision_var_samp_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionVarSampOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type InvoiceBookingRevisionVarianceFields = {
  readonly __typename?: "invoice_booking_revision_variance_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "invoice_booking_revision" */
export type InvoiceBookingRevisionVarianceOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** select columns of table "invoice_booking" */
export enum InvoiceBookingSelectColumn {
  /** column name */
  BookingId = "booking_id",
  /** column name */
  BookingRevision = "booking_revision",
  /** column name */
  BookingValuationId = "booking_valuation_id",
  /** column name */
  BookingValuationRevision = "booking_valuation_revision",
  /** column name */
  DeletedFromInvoice = "deleted_from_invoice",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  StartingAtInvoiceRevision = "starting_at_invoice_revision",
}

/** input type for updating data in table "invoice_booking" */
export type InvoiceBookingSetInput = {
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate stddev on columns */
export type InvoiceBookingStddevFields = {
  readonly __typename?: "invoice_booking_stddev_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "invoice_booking" */
export type InvoiceBookingStddevOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type InvoiceBookingStddevPopFields = {
  readonly __typename?: "invoice_booking_stddev_pop_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "invoice_booking" */
export type InvoiceBookingStddevPopOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type InvoiceBookingStddevSampFields = {
  readonly __typename?: "invoice_booking_stddev_samp_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "invoice_booking" */
export type InvoiceBookingStddevSampOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "invoice_booking" */
export type InvoiceBookingStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceBookingStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceBookingStreamCursorValueInput = {
  readonly booking_id?: Maybe<Scalars["uuid"]>
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted_from_invoice?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** aggregate sum on columns */
export type InvoiceBookingSumFields = {
  readonly __typename?: "invoice_booking_sum_fields"
  readonly booking_revision?: Maybe<Scalars["Int"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "invoice_booking" */
export type InvoiceBookingSumOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** update columns of table "invoice_booking" */
export enum InvoiceBookingUpdateColumn {
  /** column name */
  BookingId = "booking_id",
  /** column name */
  BookingRevision = "booking_revision",
  /** column name */
  BookingValuationId = "booking_valuation_id",
  /** column name */
  BookingValuationRevision = "booking_valuation_revision",
  /** column name */
  DeletedFromInvoice = "deleted_from_invoice",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  StartingAtInvoiceRevision = "starting_at_invoice_revision",
}

export type InvoiceBookingUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<InvoiceBookingIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceBookingSetInput>
  readonly where: InvoiceBookingBoolExp
}

/** aggregate var_pop on columns */
export type InvoiceBookingVarPopFields = {
  readonly __typename?: "invoice_booking_var_pop_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "invoice_booking" */
export type InvoiceBookingVarPopOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type InvoiceBookingVarSampFields = {
  readonly __typename?: "invoice_booking_var_samp_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "invoice_booking" */
export type InvoiceBookingVarSampOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type InvoiceBookingVarianceFields = {
  readonly __typename?: "invoice_booking_variance_fields"
  readonly booking_revision?: Maybe<Scalars["Float"]>
  readonly booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly starting_at_invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "invoice_booking" */
export type InvoiceBookingVarianceOrderBy = {
  readonly booking_revision?: Maybe<OrderBy>
  readonly booking_valuation_revision?: Maybe<OrderBy>
  readonly starting_at_invoice_revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "invoice". All fields are combined with a logical 'AND'. */
export type InvoiceBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceBoolExp>>
  readonly _not?: Maybe<InvoiceBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceBoolExp>>
  readonly archived?: Maybe<BooleanComparisonExp>
  readonly client_id?: Maybe<UuidComparisonExp>
  readonly client_latest?: Maybe<ClientBoolExp>
  readonly client_revision?: Maybe<IntComparisonExp>
  readonly client_version?: Maybe<ClientRevisionBoolExp>
  readonly date?: Maybe<TimestamptzComparisonExp>
  readonly default_booking_valuation_id?: Maybe<UuidComparisonExp>
  readonly default_booking_valuation_revision?: Maybe<IntComparisonExp>
  readonly default_booking_valuation_version?: Maybe<BookingValuationRevisionBoolExp>
  readonly deleted?: Maybe<BooleanComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_activities?: Maybe<InvoiceActivityBoolExp>
  readonly invoice_bookings?: Maybe<InvoiceBookingBoolExp>
  readonly invoice_emails?: Maybe<InvoiceEmailBoolExp>
  readonly invoice_revisions?: Maybe<InvoiceRevisionBoolExp>
  readonly invoice_valuation_id?: Maybe<UuidComparisonExp>
  readonly invoice_valuation_revision?: Maybe<IntComparisonExp>
  readonly invoice_valuation_version?: Maybe<InvoiceValuationRevisionBoolExp>
  readonly name?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "invoice" */
export enum InvoiceConstraint {
  /** unique or primary key constraint on columns "name", "deleted", "client_id" */
  InvoiceClientIdNameDeletedKey = "invoice_client_id_name_deleted_key",
  /** unique or primary key constraint on columns "id" */
  InvoicePkey = "invoice_pkey",
}

/** The RWH (RPC watering hole) for emailing of invoice PDFs to clients. */
export type InvoiceEmail = {
  readonly __typename?: "invoice_email"
  readonly batch_id: Scalars["uuid"]
  readonly error_remark?: Maybe<Scalars["String"]>
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice: Invoice
  readonly invoice_id: Scalars["uuid"]
  readonly invoice_revision: Scalars["Int"]
  /** An object relationship */
  readonly invoice_version?: Maybe<InvoiceRevision>
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec: Scalars["jsonb"]
  readonly rejection_remark?: Maybe<Scalars["String"]>
  /** although this field is redundant, given when_succeeded and when_failed, we need this to implement the only-one-unacked-per-invoice-id constraint. Null values are skipped by the unique index we would use for that, so we need something non-nullable. */
  readonly terminated: Scalars["Boolean"]
  readonly when_acked?: Maybe<Scalars["timestamptz"]>
  readonly when_failed?: Maybe<Scalars["timestamptz"]>
  readonly when_requested: Scalars["timestamptz"]
  readonly when_succeeded?: Maybe<Scalars["timestamptz"]>
}

/** The RWH (RPC watering hole) for emailing of invoice PDFs to clients. */
export type InvoiceEmailPdfSpecArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "invoice_email" */
export type InvoiceEmailAggregate = {
  readonly __typename?: "invoice_email_aggregate"
  readonly aggregate?: Maybe<InvoiceEmailAggregateFields>
  readonly nodes: ReadonlyArray<InvoiceEmail>
}

/** aggregate fields of "invoice_email" */
export type InvoiceEmailAggregateFields = {
  readonly __typename?: "invoice_email_aggregate_fields"
  readonly avg?: Maybe<InvoiceEmailAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceEmailMaxFields>
  readonly min?: Maybe<InvoiceEmailMinFields>
  readonly stddev?: Maybe<InvoiceEmailStddevFields>
  readonly stddev_pop?: Maybe<InvoiceEmailStddevPopFields>
  readonly stddev_samp?: Maybe<InvoiceEmailStddevSampFields>
  readonly sum?: Maybe<InvoiceEmailSumFields>
  readonly var_pop?: Maybe<InvoiceEmailVarPopFields>
  readonly var_samp?: Maybe<InvoiceEmailVarSampFields>
  readonly variance?: Maybe<InvoiceEmailVarianceFields>
}

/** aggregate fields of "invoice_email" */
export type InvoiceEmailAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice_email" */
export type InvoiceEmailAggregateOrderBy = {
  readonly avg?: Maybe<InvoiceEmailAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceEmailMaxOrderBy>
  readonly min?: Maybe<InvoiceEmailMinOrderBy>
  readonly stddev?: Maybe<InvoiceEmailStddevOrderBy>
  readonly stddev_pop?: Maybe<InvoiceEmailStddevPopOrderBy>
  readonly stddev_samp?: Maybe<InvoiceEmailStddevSampOrderBy>
  readonly sum?: Maybe<InvoiceEmailSumOrderBy>
  readonly var_pop?: Maybe<InvoiceEmailVarPopOrderBy>
  readonly var_samp?: Maybe<InvoiceEmailVarSampOrderBy>
  readonly variance?: Maybe<InvoiceEmailVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type InvoiceEmailAppendInput = {
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "invoice_email" */
export type InvoiceEmailArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceEmailInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceEmailOnConflict>
}

/** aggregate avg on columns */
export type InvoiceEmailAvgFields = {
  readonly __typename?: "invoice_email_avg_fields"
  readonly invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "invoice_email" */
export type InvoiceEmailAvgOrderBy = {
  readonly invoice_revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "invoice_email". All fields are combined with a logical 'AND'. */
export type InvoiceEmailBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceEmailBoolExp>>
  readonly _not?: Maybe<InvoiceEmailBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceEmailBoolExp>>
  readonly batch_id?: Maybe<UuidComparisonExp>
  readonly error_remark?: Maybe<StringComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice?: Maybe<InvoiceBoolExp>
  readonly invoice_id?: Maybe<UuidComparisonExp>
  readonly invoice_revision?: Maybe<IntComparisonExp>
  readonly invoice_version?: Maybe<InvoiceRevisionBoolExp>
  readonly pdf_spec?: Maybe<JsonbComparisonExp>
  readonly rejection_remark?: Maybe<StringComparisonExp>
  readonly terminated?: Maybe<BooleanComparisonExp>
  readonly when_acked?: Maybe<TimestamptzComparisonExp>
  readonly when_failed?: Maybe<TimestamptzComparisonExp>
  readonly when_requested?: Maybe<TimestamptzComparisonExp>
  readonly when_succeeded?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "invoice_email" */
export enum InvoiceEmailConstraint {
  /** unique or primary key constraint on columns "terminated", "invoice_id" */
  InvoiceEmailOnlyOneUnterminatedEmailPerInvoiceId = "invoice_email__only_one_unterminated_email_per_invoice_id",
  /** unique or primary key constraint on columns "invoice_id", "batch_id" */
  InvoiceEmailInvoiceIdBatchIdKey = "invoice_email_invoice_id_batch_id_key",
  /** unique or primary key constraint on columns "id" */
  InvoiceEmailPkey = "invoice_email_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type InvoiceEmailDeleteAtPathInput = {
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type InvoiceEmailDeleteElemInput = {
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type InvoiceEmailDeleteKeyInput = {
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "invoice_email" */
export type InvoiceEmailIncInput = {
  readonly invoice_revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "invoice_email" */
export type InvoiceEmailInsertInput = {
  readonly batch_id?: Maybe<Scalars["uuid"]>
  readonly error_remark?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice?: Maybe<InvoiceObjRelInsertInput>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly invoice_revision?: Maybe<Scalars["Int"]>
  readonly invoice_version?: Maybe<InvoiceRevisionObjRelInsertInput>
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec?: Maybe<Scalars["jsonb"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  /** although this field is redundant, given when_succeeded and when_failed, we need this to implement the only-one-unacked-per-invoice-id constraint. Null values are skipped by the unique index we would use for that, so we need something non-nullable. */
  readonly terminated?: Maybe<Scalars["Boolean"]>
  readonly when_acked?: Maybe<Scalars["timestamptz"]>
  readonly when_failed?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_succeeded?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type InvoiceEmailMaxFields = {
  readonly __typename?: "invoice_email_max_fields"
  readonly batch_id?: Maybe<Scalars["uuid"]>
  readonly error_remark?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly invoice_revision?: Maybe<Scalars["Int"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  readonly when_acked?: Maybe<Scalars["timestamptz"]>
  readonly when_failed?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_succeeded?: Maybe<Scalars["timestamptz"]>
}

/** order by max() on columns of table "invoice_email" */
export type InvoiceEmailMaxOrderBy = {
  readonly batch_id?: Maybe<OrderBy>
  readonly error_remark?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly invoice_revision?: Maybe<OrderBy>
  readonly rejection_remark?: Maybe<OrderBy>
  readonly when_acked?: Maybe<OrderBy>
  readonly when_failed?: Maybe<OrderBy>
  readonly when_requested?: Maybe<OrderBy>
  readonly when_succeeded?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceEmailMinFields = {
  readonly __typename?: "invoice_email_min_fields"
  readonly batch_id?: Maybe<Scalars["uuid"]>
  readonly error_remark?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly invoice_revision?: Maybe<Scalars["Int"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  readonly when_acked?: Maybe<Scalars["timestamptz"]>
  readonly when_failed?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_succeeded?: Maybe<Scalars["timestamptz"]>
}

/** order by min() on columns of table "invoice_email" */
export type InvoiceEmailMinOrderBy = {
  readonly batch_id?: Maybe<OrderBy>
  readonly error_remark?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly invoice_revision?: Maybe<OrderBy>
  readonly rejection_remark?: Maybe<OrderBy>
  readonly when_acked?: Maybe<OrderBy>
  readonly when_failed?: Maybe<OrderBy>
  readonly when_requested?: Maybe<OrderBy>
  readonly when_succeeded?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice_email" */
export type InvoiceEmailMutationResponse = {
  readonly __typename?: "invoice_email_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<InvoiceEmail>
}

/** on_conflict condition type for table "invoice_email" */
export type InvoiceEmailOnConflict = {
  readonly constraint: InvoiceEmailConstraint
  readonly update_columns?: ReadonlyArray<InvoiceEmailUpdateColumn>
  readonly where?: Maybe<InvoiceEmailBoolExp>
}

/** Ordering options when selecting data from "invoice_email". */
export type InvoiceEmailOrderBy = {
  readonly batch_id?: Maybe<OrderBy>
  readonly error_remark?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice?: Maybe<InvoiceOrderBy>
  readonly invoice_id?: Maybe<OrderBy>
  readonly invoice_revision?: Maybe<OrderBy>
  readonly invoice_version?: Maybe<InvoiceRevisionOrderBy>
  readonly pdf_spec?: Maybe<OrderBy>
  readonly rejection_remark?: Maybe<OrderBy>
  readonly terminated?: Maybe<OrderBy>
  readonly when_acked?: Maybe<OrderBy>
  readonly when_failed?: Maybe<OrderBy>
  readonly when_requested?: Maybe<OrderBy>
  readonly when_succeeded?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice_email */
export type InvoiceEmailPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type InvoiceEmailPrependInput = {
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "invoice_email" */
export enum InvoiceEmailSelectColumn {
  /** column name */
  BatchId = "batch_id",
  /** column name */
  ErrorRemark = "error_remark",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  InvoiceRevision = "invoice_revision",
  /** column name */
  PdfSpec = "pdf_spec",
  /** column name */
  RejectionRemark = "rejection_remark",
  /** column name */
  Terminated = "terminated",
  /** column name */
  WhenAcked = "when_acked",
  /** column name */
  WhenFailed = "when_failed",
  /** column name */
  WhenRequested = "when_requested",
  /** column name */
  WhenSucceeded = "when_succeeded",
}

/** input type for updating data in table "invoice_email" */
export type InvoiceEmailSetInput = {
  readonly batch_id?: Maybe<Scalars["uuid"]>
  readonly error_remark?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly invoice_revision?: Maybe<Scalars["Int"]>
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec?: Maybe<Scalars["jsonb"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  /** although this field is redundant, given when_succeeded and when_failed, we need this to implement the only-one-unacked-per-invoice-id constraint. Null values are skipped by the unique index we would use for that, so we need something non-nullable. */
  readonly terminated?: Maybe<Scalars["Boolean"]>
  readonly when_acked?: Maybe<Scalars["timestamptz"]>
  readonly when_failed?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_succeeded?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type InvoiceEmailStddevFields = {
  readonly __typename?: "invoice_email_stddev_fields"
  readonly invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "invoice_email" */
export type InvoiceEmailStddevOrderBy = {
  readonly invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type InvoiceEmailStddevPopFields = {
  readonly __typename?: "invoice_email_stddev_pop_fields"
  readonly invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "invoice_email" */
export type InvoiceEmailStddevPopOrderBy = {
  readonly invoice_revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type InvoiceEmailStddevSampFields = {
  readonly __typename?: "invoice_email_stddev_samp_fields"
  readonly invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "invoice_email" */
export type InvoiceEmailStddevSampOrderBy = {
  readonly invoice_revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "invoice_email" */
export type InvoiceEmailStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceEmailStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceEmailStreamCursorValueInput = {
  readonly batch_id?: Maybe<Scalars["uuid"]>
  readonly error_remark?: Maybe<Scalars["String"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_id?: Maybe<Scalars["uuid"]>
  readonly invoice_revision?: Maybe<Scalars["Int"]>
  /** The recipe that should be used to generate a PDF for this invoice. */
  readonly pdf_spec?: Maybe<Scalars["jsonb"]>
  readonly rejection_remark?: Maybe<Scalars["String"]>
  /** although this field is redundant, given when_succeeded and when_failed, we need this to implement the only-one-unacked-per-invoice-id constraint. Null values are skipped by the unique index we would use for that, so we need something non-nullable. */
  readonly terminated?: Maybe<Scalars["Boolean"]>
  readonly when_acked?: Maybe<Scalars["timestamptz"]>
  readonly when_failed?: Maybe<Scalars["timestamptz"]>
  readonly when_requested?: Maybe<Scalars["timestamptz"]>
  readonly when_succeeded?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type InvoiceEmailSumFields = {
  readonly __typename?: "invoice_email_sum_fields"
  readonly invoice_revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "invoice_email" */
export type InvoiceEmailSumOrderBy = {
  readonly invoice_revision?: Maybe<OrderBy>
}

/** update columns of table "invoice_email" */
export enum InvoiceEmailUpdateColumn {
  /** column name */
  BatchId = "batch_id",
  /** column name */
  ErrorRemark = "error_remark",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceId = "invoice_id",
  /** column name */
  InvoiceRevision = "invoice_revision",
  /** column name */
  PdfSpec = "pdf_spec",
  /** column name */
  RejectionRemark = "rejection_remark",
  /** column name */
  Terminated = "terminated",
  /** column name */
  WhenAcked = "when_acked",
  /** column name */
  WhenFailed = "when_failed",
  /** column name */
  WhenRequested = "when_requested",
  /** column name */
  WhenSucceeded = "when_succeeded",
}

export type InvoiceEmailUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<InvoiceEmailAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<InvoiceEmailDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<InvoiceEmailDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<InvoiceEmailDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<InvoiceEmailIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<InvoiceEmailPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceEmailSetInput>
  readonly where: InvoiceEmailBoolExp
}

/** aggregate var_pop on columns */
export type InvoiceEmailVarPopFields = {
  readonly __typename?: "invoice_email_var_pop_fields"
  readonly invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "invoice_email" */
export type InvoiceEmailVarPopOrderBy = {
  readonly invoice_revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type InvoiceEmailVarSampFields = {
  readonly __typename?: "invoice_email_var_samp_fields"
  readonly invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "invoice_email" */
export type InvoiceEmailVarSampOrderBy = {
  readonly invoice_revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type InvoiceEmailVarianceFields = {
  readonly __typename?: "invoice_email_variance_fields"
  readonly invoice_revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "invoice_email" */
export type InvoiceEmailVarianceOrderBy = {
  readonly invoice_revision?: Maybe<OrderBy>
}

/** input type for incrementing numeric columns in table "invoice" */
export type InvoiceIncInput = {
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "invoice" */
export type InvoiceInsertInput = {
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_latest?: Maybe<ClientObjRelInsertInput>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly client_version?: Maybe<ClientRevisionObjRelInsertInput>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly default_booking_valuation_version?: Maybe<BookingValuationRevisionObjRelInsertInput>
  readonly deleted?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_activities?: Maybe<InvoiceActivityArrRelInsertInput>
  readonly invoice_bookings?: Maybe<InvoiceBookingArrRelInsertInput>
  readonly invoice_emails?: Maybe<InvoiceEmailArrRelInsertInput>
  readonly invoice_revisions?: Maybe<InvoiceRevisionArrRelInsertInput>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly invoice_valuation_version?: Maybe<InvoiceValuationRevisionObjRelInsertInput>
  readonly name?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type InvoiceMaxFields = {
  readonly __typename?: "invoice_max_fields"
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "invoice" */
export type InvoiceMaxOrderBy = {
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly date?: Maybe<OrderBy>
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_valuation_id?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceMinFields = {
  readonly __typename?: "invoice_min_fields"
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "invoice" */
export type InvoiceMinOrderBy = {
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly date?: Maybe<OrderBy>
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_valuation_id?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice" */
export type InvoiceMutationResponse = {
  readonly __typename?: "invoice_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<Invoice>
}

/** input type for inserting object relation for remote table "invoice" */
export type InvoiceObjRelInsertInput = {
  readonly data: InvoiceInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceOnConflict>
}

/** on_conflict condition type for table "invoice" */
export type InvoiceOnConflict = {
  readonly constraint: InvoiceConstraint
  readonly update_columns?: ReadonlyArray<InvoiceUpdateColumn>
  readonly where?: Maybe<InvoiceBoolExp>
}

/** Ordering options when selecting data from "invoice". */
export type InvoiceOrderBy = {
  readonly archived?: Maybe<OrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly client_latest?: Maybe<ClientOrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly client_version?: Maybe<ClientRevisionOrderBy>
  readonly date?: Maybe<OrderBy>
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_version?: Maybe<BookingValuationRevisionOrderBy>
  readonly deleted?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_activities_aggregate?: Maybe<InvoiceActivityAggregateOrderBy>
  readonly invoice_bookings_aggregate?: Maybe<InvoiceBookingAggregateOrderBy>
  readonly invoice_emails_aggregate?: Maybe<InvoiceEmailAggregateOrderBy>
  readonly invoice_revisions_aggregate?: Maybe<InvoiceRevisionAggregateOrderBy>
  readonly invoice_valuation_id?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_version?: Maybe<InvoiceValuationRevisionOrderBy>
  readonly name?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice */
export type InvoicePkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** columns and relationships of "invoice_revision" */
export type InvoiceRevision = {
  readonly __typename?: "invoice_revision"
  readonly archived: Scalars["Boolean"]
  /** An object relationship */
  readonly client?: Maybe<Client>
  readonly client_id: Scalars["uuid"]
  readonly client_revision: Scalars["Int"]
  readonly date: Scalars["timestamptz"]
  readonly default_booking_valuation_id: Scalars["uuid"]
  readonly default_booking_valuation_revision: Scalars["Int"]
  readonly deleted: Scalars["Boolean"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice: Invoice
  /** An array relationship */
  readonly invoice_activities: ReadonlyArray<InvoiceActivity>
  /** An aggregate relationship */
  readonly invoice_activities_aggregate: InvoiceActivityAggregate
  /** An array relationship */
  readonly invoice_bookings: ReadonlyArray<InvoiceBooking>
  /** An aggregate relationship */
  readonly invoice_bookings_aggregate: InvoiceBookingAggregate
  /** An array relationship */
  readonly invoice_emails: ReadonlyArray<InvoiceEmail>
  /** An aggregate relationship */
  readonly invoice_emails_aggregate: InvoiceEmailAggregate
  readonly invoice_valuation_id: Scalars["uuid"]
  readonly invoice_valuation_revision: Scalars["Int"]
  readonly name: Scalars["String"]
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
}

/** columns and relationships of "invoice_revision" */
export type InvoiceRevisionInvoiceActivitiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

/** columns and relationships of "invoice_revision" */
export type InvoiceRevisionInvoiceActivitiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

/** columns and relationships of "invoice_revision" */
export type InvoiceRevisionInvoiceBookingsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

/** columns and relationships of "invoice_revision" */
export type InvoiceRevisionInvoiceBookingsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

/** columns and relationships of "invoice_revision" */
export type InvoiceRevisionInvoiceEmailsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceEmailOrderBy>>
  where?: Maybe<InvoiceEmailBoolExp>
}

/** columns and relationships of "invoice_revision" */
export type InvoiceRevisionInvoiceEmailsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceEmailOrderBy>>
  where?: Maybe<InvoiceEmailBoolExp>
}

/** aggregated selection of "invoice_revision" */
export type InvoiceRevisionAggregate = {
  readonly __typename?: "invoice_revision_aggregate"
  readonly aggregate?: Maybe<InvoiceRevisionAggregateFields>
  readonly nodes: ReadonlyArray<InvoiceRevision>
}

/** aggregate fields of "invoice_revision" */
export type InvoiceRevisionAggregateFields = {
  readonly __typename?: "invoice_revision_aggregate_fields"
  readonly avg?: Maybe<InvoiceRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceRevisionMaxFields>
  readonly min?: Maybe<InvoiceRevisionMinFields>
  readonly stddev?: Maybe<InvoiceRevisionStddevFields>
  readonly stddev_pop?: Maybe<InvoiceRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<InvoiceRevisionStddevSampFields>
  readonly sum?: Maybe<InvoiceRevisionSumFields>
  readonly var_pop?: Maybe<InvoiceRevisionVarPopFields>
  readonly var_samp?: Maybe<InvoiceRevisionVarSampFields>
  readonly variance?: Maybe<InvoiceRevisionVarianceFields>
}

/** aggregate fields of "invoice_revision" */
export type InvoiceRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice_revision" */
export type InvoiceRevisionAggregateOrderBy = {
  readonly avg?: Maybe<InvoiceRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceRevisionMaxOrderBy>
  readonly min?: Maybe<InvoiceRevisionMinOrderBy>
  readonly stddev?: Maybe<InvoiceRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<InvoiceRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<InvoiceRevisionStddevSampOrderBy>
  readonly sum?: Maybe<InvoiceRevisionSumOrderBy>
  readonly var_pop?: Maybe<InvoiceRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<InvoiceRevisionVarSampOrderBy>
  readonly variance?: Maybe<InvoiceRevisionVarianceOrderBy>
}

/** input type for inserting array relation for remote table "invoice_revision" */
export type InvoiceRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceRevisionOnConflict>
}

/** aggregate avg on columns */
export type InvoiceRevisionAvgFields = {
  readonly __typename?: "invoice_revision_avg_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "invoice_revision" */
export type InvoiceRevisionAvgOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "invoice_revision". All fields are combined with a logical 'AND'. */
export type InvoiceRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceRevisionBoolExp>>
  readonly _not?: Maybe<InvoiceRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceRevisionBoolExp>>
  readonly archived?: Maybe<BooleanComparisonExp>
  readonly client?: Maybe<ClientBoolExp>
  readonly client_id?: Maybe<UuidComparisonExp>
  readonly client_revision?: Maybe<IntComparisonExp>
  readonly date?: Maybe<TimestamptzComparisonExp>
  readonly default_booking_valuation_id?: Maybe<UuidComparisonExp>
  readonly default_booking_valuation_revision?: Maybe<IntComparisonExp>
  readonly deleted?: Maybe<BooleanComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice?: Maybe<InvoiceBoolExp>
  readonly invoice_activities?: Maybe<InvoiceActivityBoolExp>
  readonly invoice_bookings?: Maybe<InvoiceBookingBoolExp>
  readonly invoice_emails?: Maybe<InvoiceEmailBoolExp>
  readonly invoice_valuation_id?: Maybe<UuidComparisonExp>
  readonly invoice_valuation_revision?: Maybe<IntComparisonExp>
  readonly name?: Maybe<StringComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "invoice_revision" */
export enum InvoiceRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  InvoiceRevisionPkey = "invoice_revision_pkey",
}

/** input type for incrementing numeric columns in table "invoice_revision" */
export type InvoiceRevisionIncInput = {
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "invoice_revision" */
export type InvoiceRevisionInsertInput = {
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly client?: Maybe<ClientObjRelInsertInput>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice?: Maybe<InvoiceObjRelInsertInput>
  readonly invoice_activities?: Maybe<InvoiceActivityArrRelInsertInput>
  readonly invoice_bookings?: Maybe<InvoiceBookingArrRelInsertInput>
  readonly invoice_emails?: Maybe<InvoiceEmailArrRelInsertInput>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type InvoiceRevisionMaxFields = {
  readonly __typename?: "invoice_revision_max_fields"
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** order by max() on columns of table "invoice_revision" */
export type InvoiceRevisionMaxOrderBy = {
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly date?: Maybe<OrderBy>
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_valuation_id?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceRevisionMinFields = {
  readonly __typename?: "invoice_revision_min_fields"
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** order by min() on columns of table "invoice_revision" */
export type InvoiceRevisionMinOrderBy = {
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly date?: Maybe<OrderBy>
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_valuation_id?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice_revision" */
export type InvoiceRevisionMutationResponse = {
  readonly __typename?: "invoice_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<InvoiceRevision>
}

/** input type for inserting object relation for remote table "invoice_revision" */
export type InvoiceRevisionObjRelInsertInput = {
  readonly data: InvoiceRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceRevisionOnConflict>
}

/** on_conflict condition type for table "invoice_revision" */
export type InvoiceRevisionOnConflict = {
  readonly constraint: InvoiceRevisionConstraint
  readonly update_columns?: ReadonlyArray<InvoiceRevisionUpdateColumn>
  readonly where?: Maybe<InvoiceRevisionBoolExp>
}

/** Ordering options when selecting data from "invoice_revision". */
export type InvoiceRevisionOrderBy = {
  readonly archived?: Maybe<OrderBy>
  readonly client?: Maybe<ClientOrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly date?: Maybe<OrderBy>
  readonly default_booking_valuation_id?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly deleted?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice?: Maybe<InvoiceOrderBy>
  readonly invoice_activities_aggregate?: Maybe<InvoiceActivityAggregateOrderBy>
  readonly invoice_bookings_aggregate?: Maybe<InvoiceBookingAggregateOrderBy>
  readonly invoice_emails_aggregate?: Maybe<InvoiceEmailAggregateOrderBy>
  readonly invoice_valuation_id?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice_revision */
export type InvoiceRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** select columns of table "invoice_revision" */
export enum InvoiceRevisionSelectColumn {
  /** column name */
  Archived = "archived",
  /** column name */
  ClientId = "client_id",
  /** column name */
  ClientRevision = "client_revision",
  /** column name */
  Date = "date",
  /** column name */
  DefaultBookingValuationId = "default_booking_valuation_id",
  /** column name */
  DefaultBookingValuationRevision = "default_booking_valuation_revision",
  /** column name */
  Deleted = "deleted",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceValuationId = "invoice_valuation_id",
  /** column name */
  InvoiceValuationRevision = "invoice_valuation_revision",
  /** column name */
  Name = "name",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

/** input type for updating data in table "invoice_revision" */
export type InvoiceRevisionSetInput = {
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type InvoiceRevisionStddevFields = {
  readonly __typename?: "invoice_revision_stddev_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "invoice_revision" */
export type InvoiceRevisionStddevOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type InvoiceRevisionStddevPopFields = {
  readonly __typename?: "invoice_revision_stddev_pop_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "invoice_revision" */
export type InvoiceRevisionStddevPopOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type InvoiceRevisionStddevSampFields = {
  readonly __typename?: "invoice_revision_stddev_samp_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "invoice_revision" */
export type InvoiceRevisionStddevSampOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "invoice_revision" */
export type InvoiceRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceRevisionStreamCursorValueInput = {
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type InvoiceRevisionSumFields = {
  readonly __typename?: "invoice_revision_sum_fields"
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "invoice_revision" */
export type InvoiceRevisionSumOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** update columns of table "invoice_revision" */
export enum InvoiceRevisionUpdateColumn {
  /** column name */
  Archived = "archived",
  /** column name */
  ClientId = "client_id",
  /** column name */
  ClientRevision = "client_revision",
  /** column name */
  Date = "date",
  /** column name */
  DefaultBookingValuationId = "default_booking_valuation_id",
  /** column name */
  DefaultBookingValuationRevision = "default_booking_valuation_revision",
  /** column name */
  Deleted = "deleted",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceValuationId = "invoice_valuation_id",
  /** column name */
  InvoiceValuationRevision = "invoice_valuation_revision",
  /** column name */
  Name = "name",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

export type InvoiceRevisionUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<InvoiceRevisionIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceRevisionSetInput>
  readonly where: InvoiceRevisionBoolExp
}

/** aggregate var_pop on columns */
export type InvoiceRevisionVarPopFields = {
  readonly __typename?: "invoice_revision_var_pop_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "invoice_revision" */
export type InvoiceRevisionVarPopOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type InvoiceRevisionVarSampFields = {
  readonly __typename?: "invoice_revision_var_samp_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "invoice_revision" */
export type InvoiceRevisionVarSampOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type InvoiceRevisionVarianceFields = {
  readonly __typename?: "invoice_revision_variance_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "invoice_revision" */
export type InvoiceRevisionVarianceOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** select columns of table "invoice" */
export enum InvoiceSelectColumn {
  /** column name */
  Archived = "archived",
  /** column name */
  ClientId = "client_id",
  /** column name */
  ClientRevision = "client_revision",
  /** column name */
  Date = "date",
  /** column name */
  DefaultBookingValuationId = "default_booking_valuation_id",
  /** column name */
  DefaultBookingValuationRevision = "default_booking_valuation_revision",
  /** column name */
  Deleted = "deleted",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceValuationId = "invoice_valuation_id",
  /** column name */
  InvoiceValuationRevision = "invoice_valuation_revision",
  /** column name */
  Name = "name",
}

/** input type for updating data in table "invoice" */
export type InvoiceSetInput = {
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type InvoiceStddevFields = {
  readonly __typename?: "invoice_stddev_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "invoice" */
export type InvoiceStddevOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type InvoiceStddevPopFields = {
  readonly __typename?: "invoice_stddev_pop_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "invoice" */
export type InvoiceStddevPopOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type InvoiceStddevSampFields = {
  readonly __typename?: "invoice_stddev_samp_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "invoice" */
export type InvoiceStddevSampOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "invoice" */
export type InvoiceStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceStreamCursorValueInput = {
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly date?: Maybe<Scalars["timestamptz"]>
  readonly default_booking_valuation_id?: Maybe<Scalars["uuid"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly deleted?: Maybe<Scalars["Boolean"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
  readonly name?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type InvoiceSumFields = {
  readonly __typename?: "invoice_sum_fields"
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Int"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "invoice" */
export type InvoiceSumOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
}

/** update columns of table "invoice" */
export enum InvoiceUpdateColumn {
  /** column name */
  Archived = "archived",
  /** column name */
  ClientId = "client_id",
  /** column name */
  ClientRevision = "client_revision",
  /** column name */
  Date = "date",
  /** column name */
  DefaultBookingValuationId = "default_booking_valuation_id",
  /** column name */
  DefaultBookingValuationRevision = "default_booking_valuation_revision",
  /** column name */
  Deleted = "deleted",
  /** column name */
  Id = "id",
  /** column name */
  InvoiceValuationId = "invoice_valuation_id",
  /** column name */
  InvoiceValuationRevision = "invoice_valuation_revision",
  /** column name */
  Name = "name",
}

export type InvoiceUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<InvoiceIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceSetInput>
  readonly where: InvoiceBoolExp
}

/** The formula defining how to calculate the payout amount or the amount to charge. */
export type InvoiceValuation = {
  readonly __typename?: "invoice_valuation"
  readonly formula: Scalars["jsonb"]
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly invoice_valuation_revisions: ReadonlyArray<InvoiceValuationRevision>
  /** An aggregate relationship */
  readonly invoice_valuation_revisions_aggregate: InvoiceValuationRevisionAggregate
  /** An array relationship */
  readonly invoices: ReadonlyArray<Invoice>
  /** An aggregate relationship */
  readonly invoices_aggregate: InvoiceAggregate
  readonly isDefault: Scalars["Boolean"]
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptianId: Scalars["uuid"]
}

/** The formula defining how to calculate the payout amount or the amount to charge. */
export type InvoiceValuationFormulaArgs = {
  path?: Maybe<Scalars["String"]>
}

/** The formula defining how to calculate the payout amount or the amount to charge. */
export type InvoiceValuationInvoiceValuationRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationRevisionOrderBy>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

/** The formula defining how to calculate the payout amount or the amount to charge. */
export type InvoiceValuationInvoiceValuationRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationRevisionOrderBy>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

/** The formula defining how to calculate the payout amount or the amount to charge. */
export type InvoiceValuationInvoicesArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

/** The formula defining how to calculate the payout amount or the amount to charge. */
export type InvoiceValuationInvoicesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

/** aggregated selection of "invoice_valuation" */
export type InvoiceValuationAggregate = {
  readonly __typename?: "invoice_valuation_aggregate"
  readonly aggregate?: Maybe<InvoiceValuationAggregateFields>
  readonly nodes: ReadonlyArray<InvoiceValuation>
}

/** aggregate fields of "invoice_valuation" */
export type InvoiceValuationAggregateFields = {
  readonly __typename?: "invoice_valuation_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceValuationMaxFields>
  readonly min?: Maybe<InvoiceValuationMinFields>
}

/** aggregate fields of "invoice_valuation" */
export type InvoiceValuationAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceValuationSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice_valuation" */
export type InvoiceValuationAggregateOrderBy = {
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceValuationMaxOrderBy>
  readonly min?: Maybe<InvoiceValuationMinOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type InvoiceValuationAppendInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "invoice_valuation" */
export type InvoiceValuationArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceValuationInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceValuationOnConflict>
}

/** Boolean expression to filter rows from the table "invoice_valuation". All fields are combined with a logical 'AND'. */
export type InvoiceValuationBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceValuationBoolExp>>
  readonly _not?: Maybe<InvoiceValuationBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceValuationBoolExp>>
  readonly formula?: Maybe<JsonbComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_valuation_revisions?: Maybe<InvoiceValuationRevisionBoolExp>
  readonly invoices?: Maybe<InvoiceBoolExp>
  readonly isDefault?: Maybe<BooleanComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptianId?: Maybe<UuidComparisonExp>
}

/** unique or primary key constraints on table "invoice_valuation" */
export enum InvoiceValuationConstraint {
  /** unique or primary key constraint on columns "is_default", "kooptian_id" */
  InvoiceValuationKooptianIdIsDefaultIdx = "invoice_valuation_kooptian_id_is_default_idx",
  /** unique or primary key constraint on columns "id" */
  InvoiceValuationPkey = "invoice_valuation_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type InvoiceValuationDeleteAtPathInput = {
  readonly formula?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type InvoiceValuationDeleteElemInput = {
  readonly formula?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type InvoiceValuationDeleteKeyInput = {
  readonly formula?: Maybe<Scalars["String"]>
}

/** input type for inserting data into table "invoice_valuation" */
export type InvoiceValuationInsertInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation_revisions?: Maybe<InvoiceValuationRevisionArrRelInsertInput>
  readonly invoices?: Maybe<InvoiceArrRelInsertInput>
  readonly isDefault?: Maybe<Scalars["Boolean"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
}

/** aggregate max on columns */
export type InvoiceValuationMaxFields = {
  readonly __typename?: "invoice_valuation_max_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
}

/** order by max() on columns of table "invoice_valuation" */
export type InvoiceValuationMaxOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptianId?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceValuationMinFields = {
  readonly __typename?: "invoice_valuation_min_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
}

/** order by min() on columns of table "invoice_valuation" */
export type InvoiceValuationMinOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptianId?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice_valuation" */
export type InvoiceValuationMutationResponse = {
  readonly __typename?: "invoice_valuation_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<InvoiceValuation>
}

/** input type for inserting object relation for remote table "invoice_valuation" */
export type InvoiceValuationObjRelInsertInput = {
  readonly data: InvoiceValuationInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceValuationOnConflict>
}

/** on_conflict condition type for table "invoice_valuation" */
export type InvoiceValuationOnConflict = {
  readonly constraint: InvoiceValuationConstraint
  readonly update_columns?: ReadonlyArray<InvoiceValuationUpdateColumn>
  readonly where?: Maybe<InvoiceValuationBoolExp>
}

/** Ordering options when selecting data from "invoice_valuation". */
export type InvoiceValuationOrderBy = {
  readonly formula?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_valuation_revisions_aggregate?: Maybe<InvoiceValuationRevisionAggregateOrderBy>
  readonly invoices_aggregate?: Maybe<InvoiceAggregateOrderBy>
  readonly isDefault?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptianId?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice_valuation */
export type InvoiceValuationPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type InvoiceValuationPrependInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "invoice_valuation_revision" */
export type InvoiceValuationRevision = {
  readonly __typename?: "invoice_valuation_revision"
  readonly formula: Scalars["jsonb"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly invoice_valuation: InvoiceValuation
  readonly isDefault: Scalars["Boolean"]
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptianId: Scalars["uuid"]
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
}

/** columns and relationships of "invoice_valuation_revision" */
export type InvoiceValuationRevisionFormulaArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "invoice_valuation_revision" */
export type InvoiceValuationRevisionAggregate = {
  readonly __typename?: "invoice_valuation_revision_aggregate"
  readonly aggregate?: Maybe<InvoiceValuationRevisionAggregateFields>
  readonly nodes: ReadonlyArray<InvoiceValuationRevision>
}

/** aggregate fields of "invoice_valuation_revision" */
export type InvoiceValuationRevisionAggregateFields = {
  readonly __typename?: "invoice_valuation_revision_aggregate_fields"
  readonly avg?: Maybe<InvoiceValuationRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<InvoiceValuationRevisionMaxFields>
  readonly min?: Maybe<InvoiceValuationRevisionMinFields>
  readonly stddev?: Maybe<InvoiceValuationRevisionStddevFields>
  readonly stddev_pop?: Maybe<InvoiceValuationRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<InvoiceValuationRevisionStddevSampFields>
  readonly sum?: Maybe<InvoiceValuationRevisionSumFields>
  readonly var_pop?: Maybe<InvoiceValuationRevisionVarPopFields>
  readonly var_samp?: Maybe<InvoiceValuationRevisionVarSampFields>
  readonly variance?: Maybe<InvoiceValuationRevisionVarianceFields>
}

/** aggregate fields of "invoice_valuation_revision" */
export type InvoiceValuationRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionAggregateOrderBy = {
  readonly avg?: Maybe<InvoiceValuationRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<InvoiceValuationRevisionMaxOrderBy>
  readonly min?: Maybe<InvoiceValuationRevisionMinOrderBy>
  readonly stddev?: Maybe<InvoiceValuationRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<InvoiceValuationRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<InvoiceValuationRevisionStddevSampOrderBy>
  readonly sum?: Maybe<InvoiceValuationRevisionSumOrderBy>
  readonly var_pop?: Maybe<InvoiceValuationRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<InvoiceValuationRevisionVarSampOrderBy>
  readonly variance?: Maybe<InvoiceValuationRevisionVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type InvoiceValuationRevisionAppendInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "invoice_valuation_revision" */
export type InvoiceValuationRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<InvoiceValuationRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceValuationRevisionOnConflict>
}

/** aggregate avg on columns */
export type InvoiceValuationRevisionAvgFields = {
  readonly __typename?: "invoice_valuation_revision_avg_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionAvgOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "invoice_valuation_revision". All fields are combined with a logical 'AND'. */
export type InvoiceValuationRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<InvoiceValuationRevisionBoolExp>>
  readonly _not?: Maybe<InvoiceValuationRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<InvoiceValuationRevisionBoolExp>>
  readonly formula?: Maybe<JsonbComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly invoice_valuation?: Maybe<InvoiceValuationBoolExp>
  readonly isDefault?: Maybe<BooleanComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptianId?: Maybe<UuidComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "invoice_valuation_revision" */
export enum InvoiceValuationRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  InvoiceValuationRevisionPkey = "invoice_valuation_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type InvoiceValuationRevisionDeleteAtPathInput = {
  readonly formula?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type InvoiceValuationRevisionDeleteElemInput = {
  readonly formula?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type InvoiceValuationRevisionDeleteKeyInput = {
  readonly formula?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "invoice_valuation_revision" */
export type InvoiceValuationRevisionIncInput = {
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "invoice_valuation_revision" */
export type InvoiceValuationRevisionInsertInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly invoice_valuation?: Maybe<InvoiceValuationObjRelInsertInput>
  readonly isDefault?: Maybe<Scalars["Boolean"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type InvoiceValuationRevisionMaxFields = {
  readonly __typename?: "invoice_valuation_revision_max_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** order by max() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionMaxOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptianId?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type InvoiceValuationRevisionMinFields = {
  readonly __typename?: "invoice_valuation_revision_min_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** order by min() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionMinOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptianId?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** response of any mutation on the table "invoice_valuation_revision" */
export type InvoiceValuationRevisionMutationResponse = {
  readonly __typename?: "invoice_valuation_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<InvoiceValuationRevision>
}

/** input type for inserting object relation for remote table "invoice_valuation_revision" */
export type InvoiceValuationRevisionObjRelInsertInput = {
  readonly data: InvoiceValuationRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<InvoiceValuationRevisionOnConflict>
}

/** on_conflict condition type for table "invoice_valuation_revision" */
export type InvoiceValuationRevisionOnConflict = {
  readonly constraint: InvoiceValuationRevisionConstraint
  readonly update_columns?: ReadonlyArray<InvoiceValuationRevisionUpdateColumn>
  readonly where?: Maybe<InvoiceValuationRevisionBoolExp>
}

/** Ordering options when selecting data from "invoice_valuation_revision". */
export type InvoiceValuationRevisionOrderBy = {
  readonly formula?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly invoice_valuation?: Maybe<InvoiceValuationOrderBy>
  readonly isDefault?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptianId?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: invoice_valuation_revision */
export type InvoiceValuationRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type InvoiceValuationRevisionPrependInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "invoice_valuation_revision" */
export enum InvoiceValuationRevisionSelectColumn {
  /** column name */
  Formula = "formula",
  /** column name */
  Id = "id",
  /** column name */
  IsDefault = "isDefault",
  /** column name */
  KooptianId = "kooptianId",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

/** input type for updating data in table "invoice_valuation_revision" */
export type InvoiceValuationRevisionSetInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly isDefault?: Maybe<Scalars["Boolean"]>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type InvoiceValuationRevisionStddevFields = {
  readonly __typename?: "invoice_valuation_revision_stddev_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionStddevOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type InvoiceValuationRevisionStddevPopFields = {
  readonly __typename?: "invoice_valuation_revision_stddev_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionStddevPopOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type InvoiceValuationRevisionStddevSampFields = {
  readonly __typename?: "invoice_valuation_revision_stddev_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionStddevSampOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "invoice_valuation_revision" */
export type InvoiceValuationRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceValuationRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceValuationRevisionStreamCursorValueInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly isDefault?: Maybe<Scalars["Boolean"]>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type InvoiceValuationRevisionSumFields = {
  readonly __typename?: "invoice_valuation_revision_sum_fields"
  readonly revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionSumOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** update columns of table "invoice_valuation_revision" */
export enum InvoiceValuationRevisionUpdateColumn {
  /** column name */
  Formula = "formula",
  /** column name */
  Id = "id",
  /** column name */
  IsDefault = "isDefault",
  /** column name */
  KooptianId = "kooptianId",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
}

export type InvoiceValuationRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<InvoiceValuationRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<InvoiceValuationRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<InvoiceValuationRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<InvoiceValuationRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<InvoiceValuationRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<InvoiceValuationRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceValuationRevisionSetInput>
  readonly where: InvoiceValuationRevisionBoolExp
}

/** aggregate var_pop on columns */
export type InvoiceValuationRevisionVarPopFields = {
  readonly __typename?: "invoice_valuation_revision_var_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionVarPopOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type InvoiceValuationRevisionVarSampFields = {
  readonly __typename?: "invoice_valuation_revision_var_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionVarSampOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type InvoiceValuationRevisionVarianceFields = {
  readonly __typename?: "invoice_valuation_revision_variance_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "invoice_valuation_revision" */
export type InvoiceValuationRevisionVarianceOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** select columns of table "invoice_valuation" */
export enum InvoiceValuationSelectColumn {
  /** column name */
  Formula = "formula",
  /** column name */
  Id = "id",
  /** column name */
  IsDefault = "isDefault",
  /** column name */
  KooptianId = "kooptianId",
}

/** input type for updating data in table "invoice_valuation" */
export type InvoiceValuationSetInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly isDefault?: Maybe<Scalars["Boolean"]>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
}

/** Streaming cursor of the table "invoice_valuation" */
export type InvoiceValuationStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: InvoiceValuationStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type InvoiceValuationStreamCursorValueInput = {
  readonly formula?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly isDefault?: Maybe<Scalars["Boolean"]>
  readonly kooptianId?: Maybe<Scalars["uuid"]>
}

/** update columns of table "invoice_valuation" */
export enum InvoiceValuationUpdateColumn {
  /** column name */
  Formula = "formula",
  /** column name */
  Id = "id",
  /** column name */
  IsDefault = "isDefault",
  /** column name */
  KooptianId = "kooptianId",
}

export type InvoiceValuationUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<InvoiceValuationAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<InvoiceValuationDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<InvoiceValuationDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<InvoiceValuationDeleteKeyInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<InvoiceValuationPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<InvoiceValuationSetInput>
  readonly where: InvoiceValuationBoolExp
}

/** aggregate var_pop on columns */
export type InvoiceVarPopFields = {
  readonly __typename?: "invoice_var_pop_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "invoice" */
export type InvoiceVarPopOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type InvoiceVarSampFields = {
  readonly __typename?: "invoice_var_samp_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "invoice" */
export type InvoiceVarSampOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type InvoiceVarianceFields = {
  readonly __typename?: "invoice_variance_fields"
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly default_booking_valuation_revision?: Maybe<Scalars["Float"]>
  readonly invoice_valuation_revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "invoice" */
export type InvoiceVarianceOrderBy = {
  readonly client_revision?: Maybe<OrderBy>
  readonly default_booking_valuation_revision?: Maybe<OrderBy>
  readonly invoice_valuation_revision?: Maybe<OrderBy>
}

export type JsonbCastExp = {
  readonly String?: Maybe<StringComparisonExp>
}

/** Boolean expression to compare columns of type "jsonb". All fields are combined with logical 'AND'. */
export type JsonbComparisonExp = {
  readonly _cast?: Maybe<JsonbCastExp>
  /** is the column contained in the given json value */
  readonly _contained_in?: Maybe<Scalars["jsonb"]>
  /** does the column contain the given json value at the top level */
  readonly _contains?: Maybe<Scalars["jsonb"]>
  readonly _eq?: Maybe<Scalars["jsonb"]>
  readonly _gt?: Maybe<Scalars["jsonb"]>
  readonly _gte?: Maybe<Scalars["jsonb"]>
  /** does the string exist as a top-level key in the column */
  readonly _has_key?: Maybe<Scalars["String"]>
  /** do all of these strings exist as top-level keys in the column */
  readonly _has_keys_all?: Maybe<ReadonlyArray<Scalars["String"]>>
  /** do any of these strings exist as top-level keys in the column */
  readonly _has_keys_any?: Maybe<ReadonlyArray<Scalars["String"]>>
  readonly _in?: Maybe<ReadonlyArray<Scalars["jsonb"]>>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  readonly _lt?: Maybe<Scalars["jsonb"]>
  readonly _lte?: Maybe<Scalars["jsonb"]>
  readonly _neq?: Maybe<Scalars["jsonb"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["jsonb"]>>
}

/** Kooptick users */
export type Kooptian = {
  readonly __typename?: "kooptian"
  /** An array relationship */
  readonly activities: ReadonlyArray<Activity>
  /** An aggregate relationship */
  readonly activities_aggregate: ActivityAggregate
  /** An array relationship */
  readonly booking_valuations: ReadonlyArray<BookingValuation>
  /** An aggregate relationship */
  readonly booking_valuations_aggregate: BookingValuationAggregate
  /** An array relationship */
  readonly clients: ReadonlyArray<Client>
  /** An aggregate relationship */
  readonly clients_aggregate: ClientAggregate
  readonly created_ts: Scalars["timestamptz"]
  readonly id: Scalars["uuid"]
  /** An array relationship */
  readonly import_requests: ReadonlyArray<ImportRequest>
  /** An aggregate relationship */
  readonly import_requests_aggregate: ImportRequestAggregate
  /** An array relationship */
  readonly invoice_valuation_revisions: ReadonlyArray<InvoiceValuationRevision>
  /** An aggregate relationship */
  readonly invoice_valuation_revisions_aggregate: InvoiceValuationRevisionAggregate
  /** An array relationship */
  readonly invoice_valuations: ReadonlyArray<InvoiceValuation>
  /** An aggregate relationship */
  readonly invoice_valuations_aggregate: InvoiceValuationAggregate
  /** An array relationship */
  readonly kooptian_events: ReadonlyArray<KooptianEvent>
  /** An aggregate relationship */
  readonly kooptian_events_aggregate: KooptianEventAggregate
  /** An array relationship */
  readonly kooptian_revisions: ReadonlyArray<KooptianRevision>
  /** An aggregate relationship */
  readonly kooptian_revisions_aggregate: KooptianRevisionAggregate
  readonly prefs?: Maybe<Scalars["jsonb"]>
  /** An array relationship */
  readonly realties: ReadonlyArray<Realty>
  /** An aggregate relationship */
  readonly realties_aggregate: RealtyAggregate
  /** Only ever set manually, by me. Ideally would come from auth0 automatically. Never set by the frontend. */
  readonly role: Scalars["String"]
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test: Scalars["Boolean"]
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username: Scalars["String"]
}

/** Kooptick users */
export type KooptianActivitiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

/** Kooptick users */
export type KooptianActivitiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

/** Kooptick users */
export type KooptianBookingValuationsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationOrderBy>>
  where?: Maybe<BookingValuationBoolExp>
}

/** Kooptick users */
export type KooptianBookingValuationsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationOrderBy>>
  where?: Maybe<BookingValuationBoolExp>
}

/** Kooptick users */
export type KooptianClientsArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientOrderBy>>
  where?: Maybe<ClientBoolExp>
}

/** Kooptick users */
export type KooptianClientsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientOrderBy>>
  where?: Maybe<ClientBoolExp>
}

/** Kooptick users */
export type KooptianImportRequestsArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRequestOrderBy>>
  where?: Maybe<ImportRequestBoolExp>
}

/** Kooptick users */
export type KooptianImportRequestsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRequestOrderBy>>
  where?: Maybe<ImportRequestBoolExp>
}

/** Kooptick users */
export type KooptianInvoiceValuationRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationRevisionOrderBy>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

/** Kooptick users */
export type KooptianInvoiceValuationRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationRevisionOrderBy>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

/** Kooptick users */
export type KooptianInvoiceValuationsArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationOrderBy>>
  where?: Maybe<InvoiceValuationBoolExp>
}

/** Kooptick users */
export type KooptianInvoiceValuationsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationOrderBy>>
  where?: Maybe<InvoiceValuationBoolExp>
}

/** Kooptick users */
export type KooptianKooptianEventsArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianEventOrderBy>>
  where?: Maybe<KooptianEventBoolExp>
}

/** Kooptick users */
export type KooptianKooptianEventsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianEventOrderBy>>
  where?: Maybe<KooptianEventBoolExp>
}

/** Kooptick users */
export type KooptianKooptianRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianRevisionOrderBy>>
  where?: Maybe<KooptianRevisionBoolExp>
}

/** Kooptick users */
export type KooptianKooptianRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianRevisionOrderBy>>
  where?: Maybe<KooptianRevisionBoolExp>
}

/** Kooptick users */
export type KooptianPrefsArgs = {
  path?: Maybe<Scalars["String"]>
}

/** Kooptick users */
export type KooptianRealtiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

/** Kooptick users */
export type KooptianRealtiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

/** aggregated selection of "kooptian" */
export type KooptianAggregate = {
  readonly __typename?: "kooptian_aggregate"
  readonly aggregate?: Maybe<KooptianAggregateFields>
  readonly nodes: ReadonlyArray<Kooptian>
}

/** aggregate fields of "kooptian" */
export type KooptianAggregateFields = {
  readonly __typename?: "kooptian_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<KooptianMaxFields>
  readonly min?: Maybe<KooptianMinFields>
}

/** aggregate fields of "kooptian" */
export type KooptianAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<KooptianSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type KooptianAppendInput = {
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** Boolean expression to filter rows from the table "kooptian". All fields are combined with a logical 'AND'. */
export type KooptianBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<KooptianBoolExp>>
  readonly _not?: Maybe<KooptianBoolExp>
  readonly _or?: Maybe<ReadonlyArray<KooptianBoolExp>>
  readonly activities?: Maybe<ActivityBoolExp>
  readonly booking_valuations?: Maybe<BookingValuationBoolExp>
  readonly clients?: Maybe<ClientBoolExp>
  readonly created_ts?: Maybe<TimestamptzComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly import_requests?: Maybe<ImportRequestBoolExp>
  readonly invoice_valuation_revisions?: Maybe<InvoiceValuationRevisionBoolExp>
  readonly invoice_valuations?: Maybe<InvoiceValuationBoolExp>
  readonly kooptian_events?: Maybe<KooptianEventBoolExp>
  readonly kooptian_revisions?: Maybe<KooptianRevisionBoolExp>
  readonly prefs?: Maybe<JsonbComparisonExp>
  readonly realties?: Maybe<RealtyBoolExp>
  readonly role?: Maybe<StringComparisonExp>
  readonly stripe_customer_id?: Maybe<StringComparisonExp>
  readonly test?: Maybe<BooleanComparisonExp>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<StringComparisonExp>
  readonly username?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "kooptian" */
export enum KooptianConstraint {
  /** unique or primary key constraint on columns "id" */
  KooptianPkey = "kooptian_pkey",
  /** unique or primary key constraint on columns "stripe_customer_id" */
  KooptianStripeCustomerIdKey = "kooptian_stripe_customer_id_key",
  /** unique or primary key constraint on columns "username" */
  KooptianUsernameKey = "kooptian_username_key",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type KooptianDeleteAtPathInput = {
  readonly prefs?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type KooptianDeleteElemInput = {
  readonly prefs?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type KooptianDeleteKeyInput = {
  readonly prefs?: Maybe<Scalars["String"]>
}

/** Kooptian event reporting for debug purposes, metrics, health checks, and potentially product research. */
export type KooptianEvent = {
  readonly __typename?: "kooptian_event"
  readonly detail: Scalars["jsonb"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptian_id: Scalars["uuid"]
  /** 0 = benign, 3 = critical */
  readonly severity: Scalars["Int"]
  readonly topic: Scalars["String"]
  readonly when_observed: Scalars["timestamptz"]
  readonly when_persisted: Scalars["timestamptz"]
  readonly when_reported?: Maybe<Scalars["timestamptz"]>
}

/** Kooptian event reporting for debug purposes, metrics, health checks, and potentially product research. */
export type KooptianEventDetailArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "kooptian_event" */
export type KooptianEventAggregate = {
  readonly __typename?: "kooptian_event_aggregate"
  readonly aggregate?: Maybe<KooptianEventAggregateFields>
  readonly nodes: ReadonlyArray<KooptianEvent>
}

/** aggregate fields of "kooptian_event" */
export type KooptianEventAggregateFields = {
  readonly __typename?: "kooptian_event_aggregate_fields"
  readonly avg?: Maybe<KooptianEventAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<KooptianEventMaxFields>
  readonly min?: Maybe<KooptianEventMinFields>
  readonly stddev?: Maybe<KooptianEventStddevFields>
  readonly stddev_pop?: Maybe<KooptianEventStddevPopFields>
  readonly stddev_samp?: Maybe<KooptianEventStddevSampFields>
  readonly sum?: Maybe<KooptianEventSumFields>
  readonly var_pop?: Maybe<KooptianEventVarPopFields>
  readonly var_samp?: Maybe<KooptianEventVarSampFields>
  readonly variance?: Maybe<KooptianEventVarianceFields>
}

/** aggregate fields of "kooptian_event" */
export type KooptianEventAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<KooptianEventSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "kooptian_event" */
export type KooptianEventAggregateOrderBy = {
  readonly avg?: Maybe<KooptianEventAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<KooptianEventMaxOrderBy>
  readonly min?: Maybe<KooptianEventMinOrderBy>
  readonly stddev?: Maybe<KooptianEventStddevOrderBy>
  readonly stddev_pop?: Maybe<KooptianEventStddevPopOrderBy>
  readonly stddev_samp?: Maybe<KooptianEventStddevSampOrderBy>
  readonly sum?: Maybe<KooptianEventSumOrderBy>
  readonly var_pop?: Maybe<KooptianEventVarPopOrderBy>
  readonly var_samp?: Maybe<KooptianEventVarSampOrderBy>
  readonly variance?: Maybe<KooptianEventVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type KooptianEventAppendInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "kooptian_event" */
export type KooptianEventArrRelInsertInput = {
  readonly data: ReadonlyArray<KooptianEventInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<KooptianEventOnConflict>
}

/** aggregate avg on columns */
export type KooptianEventAvgFields = {
  readonly __typename?: "kooptian_event_avg_fields"
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "kooptian_event" */
export type KooptianEventAvgOrderBy = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "kooptian_event". All fields are combined with a logical 'AND'. */
export type KooptianEventBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<KooptianEventBoolExp>>
  readonly _not?: Maybe<KooptianEventBoolExp>
  readonly _or?: Maybe<ReadonlyArray<KooptianEventBoolExp>>
  readonly detail?: Maybe<JsonbComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly severity?: Maybe<IntComparisonExp>
  readonly topic?: Maybe<StringComparisonExp>
  readonly when_observed?: Maybe<TimestamptzComparisonExp>
  readonly when_persisted?: Maybe<TimestamptzComparisonExp>
  readonly when_reported?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "kooptian_event" */
export enum KooptianEventConstraint {
  /** unique or primary key constraint on columns "id" */
  KooptianEventPkey = "kooptian_event_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type KooptianEventDeleteAtPathInput = {
  readonly detail?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type KooptianEventDeleteElemInput = {
  readonly detail?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type KooptianEventDeleteKeyInput = {
  readonly detail?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "kooptian_event" */
export type KooptianEventIncInput = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "kooptian_event" */
export type KooptianEventInsertInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
  readonly when_reported?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type KooptianEventMaxFields = {
  readonly __typename?: "kooptian_event_max_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
  readonly when_reported?: Maybe<Scalars["timestamptz"]>
}

/** order by max() on columns of table "kooptian_event" */
export type KooptianEventMaxOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
  readonly topic?: Maybe<OrderBy>
  readonly when_observed?: Maybe<OrderBy>
  readonly when_persisted?: Maybe<OrderBy>
  readonly when_reported?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type KooptianEventMinFields = {
  readonly __typename?: "kooptian_event_min_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
  readonly when_reported?: Maybe<Scalars["timestamptz"]>
}

/** order by min() on columns of table "kooptian_event" */
export type KooptianEventMinOrderBy = {
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
  readonly topic?: Maybe<OrderBy>
  readonly when_observed?: Maybe<OrderBy>
  readonly when_persisted?: Maybe<OrderBy>
  readonly when_reported?: Maybe<OrderBy>
}

/** response of any mutation on the table "kooptian_event" */
export type KooptianEventMutationResponse = {
  readonly __typename?: "kooptian_event_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<KooptianEvent>
}

/** on_conflict condition type for table "kooptian_event" */
export type KooptianEventOnConflict = {
  readonly constraint: KooptianEventConstraint
  readonly update_columns?: ReadonlyArray<KooptianEventUpdateColumn>
  readonly where?: Maybe<KooptianEventBoolExp>
}

/** Ordering options when selecting data from "kooptian_event". */
export type KooptianEventOrderBy = {
  readonly detail?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly severity?: Maybe<OrderBy>
  readonly topic?: Maybe<OrderBy>
  readonly when_observed?: Maybe<OrderBy>
  readonly when_persisted?: Maybe<OrderBy>
  readonly when_reported?: Maybe<OrderBy>
}

/** primary key columns input for table: kooptian_event */
export type KooptianEventPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type KooptianEventPrependInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "kooptian_event" */
export enum KooptianEventSelectColumn {
  /** column name */
  Detail = "detail",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Severity = "severity",
  /** column name */
  Topic = "topic",
  /** column name */
  WhenObserved = "when_observed",
  /** column name */
  WhenPersisted = "when_persisted",
  /** column name */
  WhenReported = "when_reported",
}

/** input type for updating data in table "kooptian_event" */
export type KooptianEventSetInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
  readonly when_reported?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type KooptianEventStddevFields = {
  readonly __typename?: "kooptian_event_stddev_fields"
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "kooptian_event" */
export type KooptianEventStddevOrderBy = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type KooptianEventStddevPopFields = {
  readonly __typename?: "kooptian_event_stddev_pop_fields"
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "kooptian_event" */
export type KooptianEventStddevPopOrderBy = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type KooptianEventStddevSampFields = {
  readonly __typename?: "kooptian_event_stddev_samp_fields"
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "kooptian_event" */
export type KooptianEventStddevSampOrderBy = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
}

/** Streaming cursor of the table "kooptian_event" */
export type KooptianEventStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: KooptianEventStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type KooptianEventStreamCursorValueInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
  readonly when_reported?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type KooptianEventSumFields = {
  readonly __typename?: "kooptian_event_sum_fields"
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "kooptian_event" */
export type KooptianEventSumOrderBy = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
}

/** update columns of table "kooptian_event" */
export enum KooptianEventUpdateColumn {
  /** column name */
  Detail = "detail",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Severity = "severity",
  /** column name */
  Topic = "topic",
  /** column name */
  WhenObserved = "when_observed",
  /** column name */
  WhenPersisted = "when_persisted",
  /** column name */
  WhenReported = "when_reported",
}

export type KooptianEventUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<KooptianEventAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<KooptianEventDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<KooptianEventDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<KooptianEventDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<KooptianEventIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<KooptianEventPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<KooptianEventSetInput>
  readonly where: KooptianEventBoolExp
}

/** aggregate var_pop on columns */
export type KooptianEventVarPopFields = {
  readonly __typename?: "kooptian_event_var_pop_fields"
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "kooptian_event" */
export type KooptianEventVarPopOrderBy = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type KooptianEventVarSampFields = {
  readonly __typename?: "kooptian_event_var_samp_fields"
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "kooptian_event" */
export type KooptianEventVarSampOrderBy = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type KooptianEventVarianceFields = {
  readonly __typename?: "kooptian_event_variance_fields"
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "kooptian_event" */
export type KooptianEventVarianceOrderBy = {
  /** 0 = benign, 3 = critical */
  readonly severity?: Maybe<OrderBy>
}

/** input type for inserting data into table "kooptian" */
export type KooptianInsertInput = {
  readonly activities?: Maybe<ActivityArrRelInsertInput>
  readonly booking_valuations?: Maybe<BookingValuationArrRelInsertInput>
  readonly clients?: Maybe<ClientArrRelInsertInput>
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly import_requests?: Maybe<ImportRequestArrRelInsertInput>
  readonly invoice_valuation_revisions?: Maybe<InvoiceValuationRevisionArrRelInsertInput>
  readonly invoice_valuations?: Maybe<InvoiceValuationArrRelInsertInput>
  readonly kooptian_events?: Maybe<KooptianEventArrRelInsertInput>
  readonly kooptian_revisions?: Maybe<KooptianRevisionArrRelInsertInput>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly realties?: Maybe<RealtyArrRelInsertInput>
  /** Only ever set manually, by me. Ideally would come from auth0 automatically. Never set by the frontend. */
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test?: Maybe<Scalars["Boolean"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type KooptianMaxFields = {
  readonly __typename?: "kooptian_max_fields"
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** Only ever set manually, by me. Ideally would come from auth0 automatically. Never set by the frontend. */
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** aggregate min on columns */
export type KooptianMinFields = {
  readonly __typename?: "kooptian_min_fields"
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** Only ever set manually, by me. Ideally would come from auth0 automatically. Never set by the frontend. */
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** response of any mutation on the table "kooptian" */
export type KooptianMutationResponse = {
  readonly __typename?: "kooptian_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<Kooptian>
}

/** input type for inserting object relation for remote table "kooptian" */
export type KooptianObjRelInsertInput = {
  readonly data: KooptianInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<KooptianOnConflict>
}

/** on_conflict condition type for table "kooptian" */
export type KooptianOnConflict = {
  readonly constraint: KooptianConstraint
  readonly update_columns?: ReadonlyArray<KooptianUpdateColumn>
  readonly where?: Maybe<KooptianBoolExp>
}

/** Ordering options when selecting data from "kooptian". */
export type KooptianOrderBy = {
  readonly activities_aggregate?: Maybe<ActivityAggregateOrderBy>
  readonly booking_valuations_aggregate?: Maybe<BookingValuationAggregateOrderBy>
  readonly clients_aggregate?: Maybe<ClientAggregateOrderBy>
  readonly created_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly import_requests_aggregate?: Maybe<ImportRequestAggregateOrderBy>
  readonly invoice_valuation_revisions_aggregate?: Maybe<InvoiceValuationRevisionAggregateOrderBy>
  readonly invoice_valuations_aggregate?: Maybe<InvoiceValuationAggregateOrderBy>
  readonly kooptian_events_aggregate?: Maybe<KooptianEventAggregateOrderBy>
  readonly kooptian_revisions_aggregate?: Maybe<KooptianRevisionAggregateOrderBy>
  readonly prefs?: Maybe<OrderBy>
  readonly realties_aggregate?: Maybe<RealtyAggregateOrderBy>
  readonly role?: Maybe<OrderBy>
  readonly stripe_customer_id?: Maybe<OrderBy>
  readonly test?: Maybe<OrderBy>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<OrderBy>
  readonly username?: Maybe<OrderBy>
}

/** primary key columns input for table: kooptian */
export type KooptianPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type KooptianPrependInput = {
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "kooptian_revision" */
export type KooptianRevision = {
  readonly __typename?: "kooptian_revision"
  readonly created_ts: Scalars["timestamptz"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
  readonly role: Scalars["String"]
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test: Scalars["Boolean"]
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username: Scalars["String"]
}

/** columns and relationships of "kooptian_revision" */
export type KooptianRevisionPrefsArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "kooptian_revision" */
export type KooptianRevisionAggregate = {
  readonly __typename?: "kooptian_revision_aggregate"
  readonly aggregate?: Maybe<KooptianRevisionAggregateFields>
  readonly nodes: ReadonlyArray<KooptianRevision>
}

/** aggregate fields of "kooptian_revision" */
export type KooptianRevisionAggregateFields = {
  readonly __typename?: "kooptian_revision_aggregate_fields"
  readonly avg?: Maybe<KooptianRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<KooptianRevisionMaxFields>
  readonly min?: Maybe<KooptianRevisionMinFields>
  readonly stddev?: Maybe<KooptianRevisionStddevFields>
  readonly stddev_pop?: Maybe<KooptianRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<KooptianRevisionStddevSampFields>
  readonly sum?: Maybe<KooptianRevisionSumFields>
  readonly var_pop?: Maybe<KooptianRevisionVarPopFields>
  readonly var_samp?: Maybe<KooptianRevisionVarSampFields>
  readonly variance?: Maybe<KooptianRevisionVarianceFields>
}

/** aggregate fields of "kooptian_revision" */
export type KooptianRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<KooptianRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "kooptian_revision" */
export type KooptianRevisionAggregateOrderBy = {
  readonly avg?: Maybe<KooptianRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<KooptianRevisionMaxOrderBy>
  readonly min?: Maybe<KooptianRevisionMinOrderBy>
  readonly stddev?: Maybe<KooptianRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<KooptianRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<KooptianRevisionStddevSampOrderBy>
  readonly sum?: Maybe<KooptianRevisionSumOrderBy>
  readonly var_pop?: Maybe<KooptianRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<KooptianRevisionVarSampOrderBy>
  readonly variance?: Maybe<KooptianRevisionVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type KooptianRevisionAppendInput = {
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "kooptian_revision" */
export type KooptianRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<KooptianRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<KooptianRevisionOnConflict>
}

/** aggregate avg on columns */
export type KooptianRevisionAvgFields = {
  readonly __typename?: "kooptian_revision_avg_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "kooptian_revision" */
export type KooptianRevisionAvgOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "kooptian_revision". All fields are combined with a logical 'AND'. */
export type KooptianRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<KooptianRevisionBoolExp>>
  readonly _not?: Maybe<KooptianRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<KooptianRevisionBoolExp>>
  readonly created_ts?: Maybe<TimestamptzComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly prefs?: Maybe<JsonbComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
  readonly role?: Maybe<StringComparisonExp>
  readonly stripe_customer_id?: Maybe<StringComparisonExp>
  readonly test?: Maybe<BooleanComparisonExp>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<StringComparisonExp>
  readonly username?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "kooptian_revision" */
export enum KooptianRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  KooptianRevisionPkey = "kooptian_revision_pkey",
  /** unique or primary key constraint on columns "stripe_customer_id" */
  KooptianRevisionStripeCustomerIdKey = "kooptian_revision_stripe_customer_id_key",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type KooptianRevisionDeleteAtPathInput = {
  readonly prefs?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type KooptianRevisionDeleteElemInput = {
  readonly prefs?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type KooptianRevisionDeleteKeyInput = {
  readonly prefs?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "kooptian_revision" */
export type KooptianRevisionIncInput = {
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "kooptian_revision" */
export type KooptianRevisionInsertInput = {
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test?: Maybe<Scalars["Boolean"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type KooptianRevisionMaxFields = {
  readonly __typename?: "kooptian_revision_max_fields"
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "kooptian_revision" */
export type KooptianRevisionMaxOrderBy = {
  readonly created_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly role?: Maybe<OrderBy>
  readonly stripe_customer_id?: Maybe<OrderBy>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<OrderBy>
  readonly username?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type KooptianRevisionMinFields = {
  readonly __typename?: "kooptian_revision_min_fields"
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "kooptian_revision" */
export type KooptianRevisionMinOrderBy = {
  readonly created_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly role?: Maybe<OrderBy>
  readonly stripe_customer_id?: Maybe<OrderBy>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<OrderBy>
  readonly username?: Maybe<OrderBy>
}

/** response of any mutation on the table "kooptian_revision" */
export type KooptianRevisionMutationResponse = {
  readonly __typename?: "kooptian_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<KooptianRevision>
}

/** on_conflict condition type for table "kooptian_revision" */
export type KooptianRevisionOnConflict = {
  readonly constraint: KooptianRevisionConstraint
  readonly update_columns?: ReadonlyArray<KooptianRevisionUpdateColumn>
  readonly where?: Maybe<KooptianRevisionBoolExp>
}

/** Ordering options when selecting data from "kooptian_revision". */
export type KooptianRevisionOrderBy = {
  readonly created_ts?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly prefs?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly role?: Maybe<OrderBy>
  readonly stripe_customer_id?: Maybe<OrderBy>
  readonly test?: Maybe<OrderBy>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<OrderBy>
  readonly username?: Maybe<OrderBy>
}

/** primary key columns input for table: kooptian_revision */
export type KooptianRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type KooptianRevisionPrependInput = {
  readonly prefs?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "kooptian_revision" */
export enum KooptianRevisionSelectColumn {
  /** column name */
  CreatedTs = "created_ts",
  /** column name */
  Id = "id",
  /** column name */
  Prefs = "prefs",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  Role = "role",
  /** column name */
  StripeCustomerId = "stripe_customer_id",
  /** column name */
  Test = "test",
  /** column name */
  TestUsernameOfKooptianWhoseVendorDataToClone = "test__username_of_kooptian_whose_vendor_data_to_clone",
  /** column name */
  Username = "username",
}

/** input type for updating data in table "kooptian_revision" */
export type KooptianRevisionSetInput = {
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test?: Maybe<Scalars["Boolean"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type KooptianRevisionStddevFields = {
  readonly __typename?: "kooptian_revision_stddev_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "kooptian_revision" */
export type KooptianRevisionStddevOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type KooptianRevisionStddevPopFields = {
  readonly __typename?: "kooptian_revision_stddev_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "kooptian_revision" */
export type KooptianRevisionStddevPopOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type KooptianRevisionStddevSampFields = {
  readonly __typename?: "kooptian_revision_stddev_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "kooptian_revision" */
export type KooptianRevisionStddevSampOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "kooptian_revision" */
export type KooptianRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: KooptianRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type KooptianRevisionStreamCursorValueInput = {
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test?: Maybe<Scalars["Boolean"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type KooptianRevisionSumFields = {
  readonly __typename?: "kooptian_revision_sum_fields"
  readonly revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "kooptian_revision" */
export type KooptianRevisionSumOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** update columns of table "kooptian_revision" */
export enum KooptianRevisionUpdateColumn {
  /** column name */
  CreatedTs = "created_ts",
  /** column name */
  Id = "id",
  /** column name */
  Prefs = "prefs",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  Role = "role",
  /** column name */
  StripeCustomerId = "stripe_customer_id",
  /** column name */
  Test = "test",
  /** column name */
  TestUsernameOfKooptianWhoseVendorDataToClone = "test__username_of_kooptian_whose_vendor_data_to_clone",
  /** column name */
  Username = "username",
}

export type KooptianRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<KooptianRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<KooptianRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<KooptianRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<KooptianRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<KooptianRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<KooptianRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<KooptianRevisionSetInput>
  readonly where: KooptianRevisionBoolExp
}

/** aggregate var_pop on columns */
export type KooptianRevisionVarPopFields = {
  readonly __typename?: "kooptian_revision_var_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "kooptian_revision" */
export type KooptianRevisionVarPopOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type KooptianRevisionVarSampFields = {
  readonly __typename?: "kooptian_revision_var_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "kooptian_revision" */
export type KooptianRevisionVarSampOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type KooptianRevisionVarianceFields = {
  readonly __typename?: "kooptian_revision_variance_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "kooptian_revision" */
export type KooptianRevisionVarianceOrderBy = {
  readonly revision?: Maybe<OrderBy>
}

/** select columns of table "kooptian" */
export enum KooptianSelectColumn {
  /** column name */
  CreatedTs = "created_ts",
  /** column name */
  Id = "id",
  /** column name */
  Prefs = "prefs",
  /** column name */
  Role = "role",
  /** column name */
  StripeCustomerId = "stripe_customer_id",
  /** column name */
  Test = "test",
  /** column name */
  TestUsernameOfKooptianWhoseVendorDataToClone = "test__username_of_kooptian_whose_vendor_data_to_clone",
  /** column name */
  Username = "username",
}

/** input type for updating data in table "kooptian" */
export type KooptianSetInput = {
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  /** Only ever set manually, by me. Ideally would come from auth0 automatically. Never set by the frontend. */
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test?: Maybe<Scalars["Boolean"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** Streaming cursor of the table "kooptian" */
export type KooptianStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: KooptianStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type KooptianStreamCursorValueInput = {
  readonly created_ts?: Maybe<Scalars["timestamptz"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly prefs?: Maybe<Scalars["jsonb"]>
  /** Only ever set manually, by me. Ideally would come from auth0 automatically. Never set by the frontend. */
  readonly role?: Maybe<Scalars["String"]>
  readonly stripe_customer_id?: Maybe<Scalars["String"]>
  readonly test?: Maybe<Scalars["Boolean"]>
  readonly test__username_of_kooptian_whose_vendor_data_to_clone?: Maybe<Scalars["String"]>
  readonly username?: Maybe<Scalars["String"]>
}

/** update columns of table "kooptian" */
export enum KooptianUpdateColumn {
  /** column name */
  CreatedTs = "created_ts",
  /** column name */
  Id = "id",
  /** column name */
  Prefs = "prefs",
  /** column name */
  Role = "role",
  /** column name */
  StripeCustomerId = "stripe_customer_id",
  /** column name */
  Test = "test",
  /** column name */
  TestUsernameOfKooptianWhoseVendorDataToClone = "test__username_of_kooptian_whose_vendor_data_to_clone",
  /** column name */
  Username = "username",
}

export type KooptianUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<KooptianAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<KooptianDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<KooptianDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<KooptianDeleteKeyInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<KooptianPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<KooptianSetInput>
  readonly where: KooptianBoolExp
}

/** mutation root */
export type MutationRoot = {
  readonly __typename?: "mutation_root"
  /** delete data from the table: "activity" */
  readonly delete_activity?: Maybe<ActivityMutationResponse>
  /** delete single row from the table: "activity" */
  readonly delete_activity_by_pk?: Maybe<Activity>
  /** delete data from the table: "activity_revision" */
  readonly delete_activity_revision?: Maybe<ActivityRevisionMutationResponse>
  /** delete single row from the table: "activity_revision" */
  readonly delete_activity_revision_by_pk?: Maybe<ActivityRevision>
  /** delete data from the table: "booking" */
  readonly delete_booking?: Maybe<BookingMutationResponse>
  /** delete single row from the table: "booking" */
  readonly delete_booking_by_pk?: Maybe<Booking>
  /** delete data from the table: "booking_revision" */
  readonly delete_booking_revision?: Maybe<BookingRevisionMutationResponse>
  /** delete single row from the table: "booking_revision" */
  readonly delete_booking_revision_by_pk?: Maybe<BookingRevision>
  /** delete data from the table: "booking_valuation" */
  readonly delete_booking_valuation?: Maybe<BookingValuationMutationResponse>
  /** delete single row from the table: "booking_valuation" */
  readonly delete_booking_valuation_by_pk?: Maybe<BookingValuation>
  /** delete data from the table: "booking_valuation_revision" */
  readonly delete_booking_valuation_revision?: Maybe<BookingValuationRevisionMutationResponse>
  /** delete single row from the table: "booking_valuation_revision" */
  readonly delete_booking_valuation_revision_by_pk?: Maybe<BookingValuationRevision>
  /** delete data from the table: "client" */
  readonly delete_client?: Maybe<ClientMutationResponse>
  /** delete single row from the table: "client" */
  readonly delete_client_by_pk?: Maybe<Client>
  /** delete data from the table: "client_revision" */
  readonly delete_client_revision?: Maybe<ClientRevisionMutationResponse>
  /** delete single row from the table: "client_revision" */
  readonly delete_client_revision_by_pk?: Maybe<ClientRevision>
  /** delete data from the table: "hostfully_booking_lead" */
  readonly delete_hostfully_booking_lead?: Maybe<HostfullyBookingLeadMutationResponse>
  /** delete single row from the table: "hostfully_booking_lead" */
  readonly delete_hostfully_booking_lead_by_pk?: Maybe<HostfullyBookingLead>
  /** delete data from the table: "hostfully_booking_lead_revision" */
  readonly delete_hostfully_booking_lead_revision?: Maybe<
    HostfullyBookingLeadRevisionMutationResponse
  >
  /** delete single row from the table: "hostfully_booking_lead_revision" */
  readonly delete_hostfully_booking_lead_revision_by_pk?: Maybe<HostfullyBookingLeadRevision>
  /** delete data from the table: "hostfully_booking_order" */
  readonly delete_hostfully_booking_order?: Maybe<HostfullyBookingOrderMutationResponse>
  /** delete single row from the table: "hostfully_booking_order" */
  readonly delete_hostfully_booking_order_by_pk?: Maybe<HostfullyBookingOrder>
  /** delete data from the table: "hostfully_booking_order_revision" */
  readonly delete_hostfully_booking_order_revision?: Maybe<
    HostfullyBookingOrderRevisionMutationResponse
  >
  /** delete single row from the table: "hostfully_booking_order_revision" */
  readonly delete_hostfully_booking_order_revision_by_pk?: Maybe<HostfullyBookingOrderRevision>
  /** delete data from the table: "hostfully_client" */
  readonly delete_hostfully_client?: Maybe<HostfullyClientMutationResponse>
  /** delete single row from the table: "hostfully_client" */
  readonly delete_hostfully_client_by_pk?: Maybe<HostfullyClient>
  /** delete data from the table: "hostfully_client_revision" */
  readonly delete_hostfully_client_revision?: Maybe<HostfullyClientRevisionMutationResponse>
  /** delete single row from the table: "hostfully_client_revision" */
  readonly delete_hostfully_client_revision_by_pk?: Maybe<HostfullyClientRevision>
  /** delete data from the table: "hostfully_realty" */
  readonly delete_hostfully_realty?: Maybe<HostfullyRealtyMutationResponse>
  /** delete single row from the table: "hostfully_realty" */
  readonly delete_hostfully_realty_by_pk?: Maybe<HostfullyRealty>
  /** delete data from the table: "hostfully_realty_revision" */
  readonly delete_hostfully_realty_revision?: Maybe<HostfullyRealtyRevisionMutationResponse>
  /** delete single row from the table: "hostfully_realty_revision" */
  readonly delete_hostfully_realty_revision_by_pk?: Maybe<HostfullyRealtyRevision>
  /** delete data from the table: "import_refresh_history" */
  readonly delete_import_refresh_history?: Maybe<ImportRefreshHistoryMutationResponse>
  /** delete single row from the table: "import_refresh_history" */
  readonly delete_import_refresh_history_by_pk?: Maybe<ImportRefreshHistory>
  /** delete data from the table: "import_refresh_request" */
  readonly delete_import_refresh_request?: Maybe<ImportRefreshRequestMutationResponse>
  /** delete single row from the table: "import_refresh_request" */
  readonly delete_import_refresh_request_by_pk?: Maybe<ImportRefreshRequest>
  /** delete data from the table: "import_request" */
  readonly delete_import_request?: Maybe<ImportRequestMutationResponse>
  /** delete single row from the table: "import_request" */
  readonly delete_import_request_by_pk?: Maybe<ImportRequest>
  /** delete data from the table: "invoice" */
  readonly delete_invoice?: Maybe<InvoiceMutationResponse>
  /** delete data from the table: "invoice_activity" */
  readonly delete_invoice_activity?: Maybe<InvoiceActivityMutationResponse>
  /** delete single row from the table: "invoice_activity" */
  readonly delete_invoice_activity_by_pk?: Maybe<InvoiceActivity>
  /** delete data from the table: "invoice_activity_revision" */
  readonly delete_invoice_activity_revision?: Maybe<InvoiceActivityRevisionMutationResponse>
  /** delete single row from the table: "invoice_activity_revision" */
  readonly delete_invoice_activity_revision_by_pk?: Maybe<InvoiceActivityRevision>
  /** delete data from the table: "invoice_booking" */
  readonly delete_invoice_booking?: Maybe<InvoiceBookingMutationResponse>
  /** delete single row from the table: "invoice_booking" */
  readonly delete_invoice_booking_by_pk?: Maybe<InvoiceBooking>
  /** delete data from the table: "invoice_booking_revision" */
  readonly delete_invoice_booking_revision?: Maybe<InvoiceBookingRevisionMutationResponse>
  /** delete single row from the table: "invoice_booking_revision" */
  readonly delete_invoice_booking_revision_by_pk?: Maybe<InvoiceBookingRevision>
  /** delete single row from the table: "invoice" */
  readonly delete_invoice_by_pk?: Maybe<Invoice>
  /** delete data from the table: "invoice_email" */
  readonly delete_invoice_email?: Maybe<InvoiceEmailMutationResponse>
  /** delete single row from the table: "invoice_email" */
  readonly delete_invoice_email_by_pk?: Maybe<InvoiceEmail>
  /** delete data from the table: "invoice_revision" */
  readonly delete_invoice_revision?: Maybe<InvoiceRevisionMutationResponse>
  /** delete single row from the table: "invoice_revision" */
  readonly delete_invoice_revision_by_pk?: Maybe<InvoiceRevision>
  /** delete data from the table: "invoice_valuation" */
  readonly delete_invoice_valuation?: Maybe<InvoiceValuationMutationResponse>
  /** delete single row from the table: "invoice_valuation" */
  readonly delete_invoice_valuation_by_pk?: Maybe<InvoiceValuation>
  /** delete data from the table: "invoice_valuation_revision" */
  readonly delete_invoice_valuation_revision?: Maybe<InvoiceValuationRevisionMutationResponse>
  /** delete single row from the table: "invoice_valuation_revision" */
  readonly delete_invoice_valuation_revision_by_pk?: Maybe<InvoiceValuationRevision>
  /** delete data from the table: "kooptian" */
  readonly delete_kooptian?: Maybe<KooptianMutationResponse>
  /** delete single row from the table: "kooptian" */
  readonly delete_kooptian_by_pk?: Maybe<Kooptian>
  /** delete data from the table: "kooptian_event" */
  readonly delete_kooptian_event?: Maybe<KooptianEventMutationResponse>
  /** delete single row from the table: "kooptian_event" */
  readonly delete_kooptian_event_by_pk?: Maybe<KooptianEvent>
  /** delete data from the table: "kooptian_revision" */
  readonly delete_kooptian_revision?: Maybe<KooptianRevisionMutationResponse>
  /** delete single row from the table: "kooptian_revision" */
  readonly delete_kooptian_revision_by_pk?: Maybe<KooptianRevision>
  /** delete data from the table: "realty" */
  readonly delete_realty?: Maybe<RealtyMutationResponse>
  /** delete single row from the table: "realty" */
  readonly delete_realty_by_pk?: Maybe<Realty>
  /** delete data from the table: "realty_revision" */
  readonly delete_realty_revision?: Maybe<RealtyRevisionMutationResponse>
  /** delete single row from the table: "realty_revision" */
  readonly delete_realty_revision_by_pk?: Maybe<RealtyRevision>
  /** delete data from the table: "req_rep_history" */
  readonly delete_req_rep_history?: Maybe<ReqRepHistoryMutationResponse>
  /** delete single row from the table: "req_rep_history" */
  readonly delete_req_rep_history_by_pk?: Maybe<ReqRepHistory>
  /** delete data from the table: "system_event" */
  readonly delete_system_event?: Maybe<SystemEventMutationResponse>
  /** delete single row from the table: "system_event" */
  readonly delete_system_event_by_pk?: Maybe<SystemEvent>
  /** delete data from the table: "time_zone" */
  readonly delete_time_zone?: Maybe<TimeZoneMutationResponse>
  /** delete single row from the table: "time_zone" */
  readonly delete_time_zone_by_pk?: Maybe<TimeZone>
  /** delete data from the table: "vendor_import_state" */
  readonly delete_vendor_import_state?: Maybe<VendorImportStateMutationResponse>
  /** delete data from the table: "vendor_import_state_blob_revision" */
  readonly delete_vendor_import_state_blob_revision?: Maybe<
    VendorImportStateBlobRevisionMutationResponse
  >
  /** delete single row from the table: "vendor_import_state" */
  readonly delete_vendor_import_state_by_pk?: Maybe<VendorImportState>
  /** insert data into the table: "activity" */
  readonly insert_activity?: Maybe<ActivityMutationResponse>
  /** insert a single row into the table: "activity" */
  readonly insert_activity_one?: Maybe<Activity>
  /** insert data into the table: "activity_revision" */
  readonly insert_activity_revision?: Maybe<ActivityRevisionMutationResponse>
  /** insert a single row into the table: "activity_revision" */
  readonly insert_activity_revision_one?: Maybe<ActivityRevision>
  /** insert data into the table: "booking" */
  readonly insert_booking?: Maybe<BookingMutationResponse>
  /** insert a single row into the table: "booking" */
  readonly insert_booking_one?: Maybe<Booking>
  /** insert data into the table: "booking_revision" */
  readonly insert_booking_revision?: Maybe<BookingRevisionMutationResponse>
  /** insert a single row into the table: "booking_revision" */
  readonly insert_booking_revision_one?: Maybe<BookingRevision>
  /** insert data into the table: "booking_valuation" */
  readonly insert_booking_valuation?: Maybe<BookingValuationMutationResponse>
  /** insert a single row into the table: "booking_valuation" */
  readonly insert_booking_valuation_one?: Maybe<BookingValuation>
  /** insert data into the table: "booking_valuation_revision" */
  readonly insert_booking_valuation_revision?: Maybe<BookingValuationRevisionMutationResponse>
  /** insert a single row into the table: "booking_valuation_revision" */
  readonly insert_booking_valuation_revision_one?: Maybe<BookingValuationRevision>
  /** insert data into the table: "client" */
  readonly insert_client?: Maybe<ClientMutationResponse>
  /** insert a single row into the table: "client" */
  readonly insert_client_one?: Maybe<Client>
  /** insert data into the table: "client_revision" */
  readonly insert_client_revision?: Maybe<ClientRevisionMutationResponse>
  /** insert a single row into the table: "client_revision" */
  readonly insert_client_revision_one?: Maybe<ClientRevision>
  /** insert data into the table: "hostfully_booking_lead" */
  readonly insert_hostfully_booking_lead?: Maybe<HostfullyBookingLeadMutationResponse>
  /** insert a single row into the table: "hostfully_booking_lead" */
  readonly insert_hostfully_booking_lead_one?: Maybe<HostfullyBookingLead>
  /** insert data into the table: "hostfully_booking_lead_revision" */
  readonly insert_hostfully_booking_lead_revision?: Maybe<
    HostfullyBookingLeadRevisionMutationResponse
  >
  /** insert a single row into the table: "hostfully_booking_lead_revision" */
  readonly insert_hostfully_booking_lead_revision_one?: Maybe<HostfullyBookingLeadRevision>
  /** insert data into the table: "hostfully_booking_order" */
  readonly insert_hostfully_booking_order?: Maybe<HostfullyBookingOrderMutationResponse>
  /** insert a single row into the table: "hostfully_booking_order" */
  readonly insert_hostfully_booking_order_one?: Maybe<HostfullyBookingOrder>
  /** insert data into the table: "hostfully_booking_order_revision" */
  readonly insert_hostfully_booking_order_revision?: Maybe<
    HostfullyBookingOrderRevisionMutationResponse
  >
  /** insert a single row into the table: "hostfully_booking_order_revision" */
  readonly insert_hostfully_booking_order_revision_one?: Maybe<HostfullyBookingOrderRevision>
  /** insert data into the table: "hostfully_client" */
  readonly insert_hostfully_client?: Maybe<HostfullyClientMutationResponse>
  /** insert a single row into the table: "hostfully_client" */
  readonly insert_hostfully_client_one?: Maybe<HostfullyClient>
  /** insert data into the table: "hostfully_client_revision" */
  readonly insert_hostfully_client_revision?: Maybe<HostfullyClientRevisionMutationResponse>
  /** insert a single row into the table: "hostfully_client_revision" */
  readonly insert_hostfully_client_revision_one?: Maybe<HostfullyClientRevision>
  /** insert data into the table: "hostfully_realty" */
  readonly insert_hostfully_realty?: Maybe<HostfullyRealtyMutationResponse>
  /** insert a single row into the table: "hostfully_realty" */
  readonly insert_hostfully_realty_one?: Maybe<HostfullyRealty>
  /** insert data into the table: "hostfully_realty_revision" */
  readonly insert_hostfully_realty_revision?: Maybe<HostfullyRealtyRevisionMutationResponse>
  /** insert a single row into the table: "hostfully_realty_revision" */
  readonly insert_hostfully_realty_revision_one?: Maybe<HostfullyRealtyRevision>
  /** insert data into the table: "import_refresh_history" */
  readonly insert_import_refresh_history?: Maybe<ImportRefreshHistoryMutationResponse>
  /** insert a single row into the table: "import_refresh_history" */
  readonly insert_import_refresh_history_one?: Maybe<ImportRefreshHistory>
  /** insert data into the table: "import_refresh_request" */
  readonly insert_import_refresh_request?: Maybe<ImportRefreshRequestMutationResponse>
  /** insert a single row into the table: "import_refresh_request" */
  readonly insert_import_refresh_request_one?: Maybe<ImportRefreshRequest>
  /** insert data into the table: "import_request" */
  readonly insert_import_request?: Maybe<ImportRequestMutationResponse>
  /** insert a single row into the table: "import_request" */
  readonly insert_import_request_one?: Maybe<ImportRequest>
  /** insert data into the table: "invoice" */
  readonly insert_invoice?: Maybe<InvoiceMutationResponse>
  /** insert data into the table: "invoice_activity" */
  readonly insert_invoice_activity?: Maybe<InvoiceActivityMutationResponse>
  /** insert a single row into the table: "invoice_activity" */
  readonly insert_invoice_activity_one?: Maybe<InvoiceActivity>
  /** insert data into the table: "invoice_activity_revision" */
  readonly insert_invoice_activity_revision?: Maybe<InvoiceActivityRevisionMutationResponse>
  /** insert a single row into the table: "invoice_activity_revision" */
  readonly insert_invoice_activity_revision_one?: Maybe<InvoiceActivityRevision>
  /** insert data into the table: "invoice_booking" */
  readonly insert_invoice_booking?: Maybe<InvoiceBookingMutationResponse>
  /** insert a single row into the table: "invoice_booking" */
  readonly insert_invoice_booking_one?: Maybe<InvoiceBooking>
  /** insert data into the table: "invoice_booking_revision" */
  readonly insert_invoice_booking_revision?: Maybe<InvoiceBookingRevisionMutationResponse>
  /** insert a single row into the table: "invoice_booking_revision" */
  readonly insert_invoice_booking_revision_one?: Maybe<InvoiceBookingRevision>
  /** insert data into the table: "invoice_email" */
  readonly insert_invoice_email?: Maybe<InvoiceEmailMutationResponse>
  /** insert a single row into the table: "invoice_email" */
  readonly insert_invoice_email_one?: Maybe<InvoiceEmail>
  /** insert a single row into the table: "invoice" */
  readonly insert_invoice_one?: Maybe<Invoice>
  /** insert data into the table: "invoice_revision" */
  readonly insert_invoice_revision?: Maybe<InvoiceRevisionMutationResponse>
  /** insert a single row into the table: "invoice_revision" */
  readonly insert_invoice_revision_one?: Maybe<InvoiceRevision>
  /** insert data into the table: "invoice_valuation" */
  readonly insert_invoice_valuation?: Maybe<InvoiceValuationMutationResponse>
  /** insert a single row into the table: "invoice_valuation" */
  readonly insert_invoice_valuation_one?: Maybe<InvoiceValuation>
  /** insert data into the table: "invoice_valuation_revision" */
  readonly insert_invoice_valuation_revision?: Maybe<InvoiceValuationRevisionMutationResponse>
  /** insert a single row into the table: "invoice_valuation_revision" */
  readonly insert_invoice_valuation_revision_one?: Maybe<InvoiceValuationRevision>
  /** insert data into the table: "kooptian" */
  readonly insert_kooptian?: Maybe<KooptianMutationResponse>
  /** insert data into the table: "kooptian_event" */
  readonly insert_kooptian_event?: Maybe<KooptianEventMutationResponse>
  /** insert a single row into the table: "kooptian_event" */
  readonly insert_kooptian_event_one?: Maybe<KooptianEvent>
  /** insert a single row into the table: "kooptian" */
  readonly insert_kooptian_one?: Maybe<Kooptian>
  /** insert data into the table: "kooptian_revision" */
  readonly insert_kooptian_revision?: Maybe<KooptianRevisionMutationResponse>
  /** insert a single row into the table: "kooptian_revision" */
  readonly insert_kooptian_revision_one?: Maybe<KooptianRevision>
  /** insert data into the table: "realty" */
  readonly insert_realty?: Maybe<RealtyMutationResponse>
  /** insert a single row into the table: "realty" */
  readonly insert_realty_one?: Maybe<Realty>
  /** insert data into the table: "realty_revision" */
  readonly insert_realty_revision?: Maybe<RealtyRevisionMutationResponse>
  /** insert a single row into the table: "realty_revision" */
  readonly insert_realty_revision_one?: Maybe<RealtyRevision>
  /** insert data into the table: "req_rep_history" */
  readonly insert_req_rep_history?: Maybe<ReqRepHistoryMutationResponse>
  /** insert a single row into the table: "req_rep_history" */
  readonly insert_req_rep_history_one?: Maybe<ReqRepHistory>
  /** insert data into the table: "system_event" */
  readonly insert_system_event?: Maybe<SystemEventMutationResponse>
  /** insert a single row into the table: "system_event" */
  readonly insert_system_event_one?: Maybe<SystemEvent>
  /** insert data into the table: "time_zone" */
  readonly insert_time_zone?: Maybe<TimeZoneMutationResponse>
  /** insert a single row into the table: "time_zone" */
  readonly insert_time_zone_one?: Maybe<TimeZone>
  /** insert data into the table: "vendor_import_state" */
  readonly insert_vendor_import_state?: Maybe<VendorImportStateMutationResponse>
  /** insert data into the table: "vendor_import_state_blob_revision" */
  readonly insert_vendor_import_state_blob_revision?: Maybe<
    VendorImportStateBlobRevisionMutationResponse
  >
  /** insert a single row into the table: "vendor_import_state_blob_revision" */
  readonly insert_vendor_import_state_blob_revision_one?: Maybe<VendorImportStateBlobRevision>
  /** insert a single row into the table: "vendor_import_state" */
  readonly insert_vendor_import_state_one?: Maybe<VendorImportState>
  /** update data of the table: "activity" */
  readonly update_activity?: Maybe<ActivityMutationResponse>
  /** update single row of the table: "activity" */
  readonly update_activity_by_pk?: Maybe<Activity>
  /** update multiples rows of table: "activity" */
  readonly update_activity_many?: Maybe<ReadonlyArray<Maybe<ActivityMutationResponse>>>
  /** update data of the table: "activity_revision" */
  readonly update_activity_revision?: Maybe<ActivityRevisionMutationResponse>
  /** update single row of the table: "activity_revision" */
  readonly update_activity_revision_by_pk?: Maybe<ActivityRevision>
  /** update multiples rows of table: "activity_revision" */
  readonly update_activity_revision_many?: Maybe<
    ReadonlyArray<Maybe<ActivityRevisionMutationResponse>>
  >
  /** update data of the table: "booking" */
  readonly update_booking?: Maybe<BookingMutationResponse>
  /** update single row of the table: "booking" */
  readonly update_booking_by_pk?: Maybe<Booking>
  /** update multiples rows of table: "booking" */
  readonly update_booking_many?: Maybe<ReadonlyArray<Maybe<BookingMutationResponse>>>
  /** update data of the table: "booking_revision" */
  readonly update_booking_revision?: Maybe<BookingRevisionMutationResponse>
  /** update single row of the table: "booking_revision" */
  readonly update_booking_revision_by_pk?: Maybe<BookingRevision>
  /** update multiples rows of table: "booking_revision" */
  readonly update_booking_revision_many?: Maybe<
    ReadonlyArray<Maybe<BookingRevisionMutationResponse>>
  >
  /** update data of the table: "booking_valuation" */
  readonly update_booking_valuation?: Maybe<BookingValuationMutationResponse>
  /** update single row of the table: "booking_valuation" */
  readonly update_booking_valuation_by_pk?: Maybe<BookingValuation>
  /** update multiples rows of table: "booking_valuation" */
  readonly update_booking_valuation_many?: Maybe<
    ReadonlyArray<Maybe<BookingValuationMutationResponse>>
  >
  /** update data of the table: "booking_valuation_revision" */
  readonly update_booking_valuation_revision?: Maybe<BookingValuationRevisionMutationResponse>
  /** update single row of the table: "booking_valuation_revision" */
  readonly update_booking_valuation_revision_by_pk?: Maybe<BookingValuationRevision>
  /** update multiples rows of table: "booking_valuation_revision" */
  readonly update_booking_valuation_revision_many?: Maybe<
    ReadonlyArray<Maybe<BookingValuationRevisionMutationResponse>>
  >
  /** update data of the table: "client" */
  readonly update_client?: Maybe<ClientMutationResponse>
  /** update single row of the table: "client" */
  readonly update_client_by_pk?: Maybe<Client>
  /** update multiples rows of table: "client" */
  readonly update_client_many?: Maybe<ReadonlyArray<Maybe<ClientMutationResponse>>>
  /** update data of the table: "client_revision" */
  readonly update_client_revision?: Maybe<ClientRevisionMutationResponse>
  /** update single row of the table: "client_revision" */
  readonly update_client_revision_by_pk?: Maybe<ClientRevision>
  /** update multiples rows of table: "client_revision" */
  readonly update_client_revision_many?: Maybe<ReadonlyArray<Maybe<ClientRevisionMutationResponse>>>
  /** update data of the table: "hostfully_booking_lead" */
  readonly update_hostfully_booking_lead?: Maybe<HostfullyBookingLeadMutationResponse>
  /** update single row of the table: "hostfully_booking_lead" */
  readonly update_hostfully_booking_lead_by_pk?: Maybe<HostfullyBookingLead>
  /** update multiples rows of table: "hostfully_booking_lead" */
  readonly update_hostfully_booking_lead_many?: Maybe<
    ReadonlyArray<Maybe<HostfullyBookingLeadMutationResponse>>
  >
  /** update data of the table: "hostfully_booking_lead_revision" */
  readonly update_hostfully_booking_lead_revision?: Maybe<
    HostfullyBookingLeadRevisionMutationResponse
  >
  /** update single row of the table: "hostfully_booking_lead_revision" */
  readonly update_hostfully_booking_lead_revision_by_pk?: Maybe<HostfullyBookingLeadRevision>
  /** update multiples rows of table: "hostfully_booking_lead_revision" */
  readonly update_hostfully_booking_lead_revision_many?: Maybe<
    ReadonlyArray<Maybe<HostfullyBookingLeadRevisionMutationResponse>>
  >
  /** update data of the table: "hostfully_booking_order" */
  readonly update_hostfully_booking_order?: Maybe<HostfullyBookingOrderMutationResponse>
  /** update single row of the table: "hostfully_booking_order" */
  readonly update_hostfully_booking_order_by_pk?: Maybe<HostfullyBookingOrder>
  /** update multiples rows of table: "hostfully_booking_order" */
  readonly update_hostfully_booking_order_many?: Maybe<
    ReadonlyArray<Maybe<HostfullyBookingOrderMutationResponse>>
  >
  /** update data of the table: "hostfully_booking_order_revision" */
  readonly update_hostfully_booking_order_revision?: Maybe<
    HostfullyBookingOrderRevisionMutationResponse
  >
  /** update single row of the table: "hostfully_booking_order_revision" */
  readonly update_hostfully_booking_order_revision_by_pk?: Maybe<HostfullyBookingOrderRevision>
  /** update multiples rows of table: "hostfully_booking_order_revision" */
  readonly update_hostfully_booking_order_revision_many?: Maybe<
    ReadonlyArray<Maybe<HostfullyBookingOrderRevisionMutationResponse>>
  >
  /** update data of the table: "hostfully_client" */
  readonly update_hostfully_client?: Maybe<HostfullyClientMutationResponse>
  /** update single row of the table: "hostfully_client" */
  readonly update_hostfully_client_by_pk?: Maybe<HostfullyClient>
  /** update multiples rows of table: "hostfully_client" */
  readonly update_hostfully_client_many?: Maybe<
    ReadonlyArray<Maybe<HostfullyClientMutationResponse>>
  >
  /** update data of the table: "hostfully_client_revision" */
  readonly update_hostfully_client_revision?: Maybe<HostfullyClientRevisionMutationResponse>
  /** update single row of the table: "hostfully_client_revision" */
  readonly update_hostfully_client_revision_by_pk?: Maybe<HostfullyClientRevision>
  /** update multiples rows of table: "hostfully_client_revision" */
  readonly update_hostfully_client_revision_many?: Maybe<
    ReadonlyArray<Maybe<HostfullyClientRevisionMutationResponse>>
  >
  /** update data of the table: "hostfully_realty" */
  readonly update_hostfully_realty?: Maybe<HostfullyRealtyMutationResponse>
  /** update single row of the table: "hostfully_realty" */
  readonly update_hostfully_realty_by_pk?: Maybe<HostfullyRealty>
  /** update multiples rows of table: "hostfully_realty" */
  readonly update_hostfully_realty_many?: Maybe<
    ReadonlyArray<Maybe<HostfullyRealtyMutationResponse>>
  >
  /** update data of the table: "hostfully_realty_revision" */
  readonly update_hostfully_realty_revision?: Maybe<HostfullyRealtyRevisionMutationResponse>
  /** update single row of the table: "hostfully_realty_revision" */
  readonly update_hostfully_realty_revision_by_pk?: Maybe<HostfullyRealtyRevision>
  /** update multiples rows of table: "hostfully_realty_revision" */
  readonly update_hostfully_realty_revision_many?: Maybe<
    ReadonlyArray<Maybe<HostfullyRealtyRevisionMutationResponse>>
  >
  /** update data of the table: "import_refresh_history" */
  readonly update_import_refresh_history?: Maybe<ImportRefreshHistoryMutationResponse>
  /** update single row of the table: "import_refresh_history" */
  readonly update_import_refresh_history_by_pk?: Maybe<ImportRefreshHistory>
  /** update multiples rows of table: "import_refresh_history" */
  readonly update_import_refresh_history_many?: Maybe<
    ReadonlyArray<Maybe<ImportRefreshHistoryMutationResponse>>
  >
  /** update data of the table: "import_refresh_request" */
  readonly update_import_refresh_request?: Maybe<ImportRefreshRequestMutationResponse>
  /** update single row of the table: "import_refresh_request" */
  readonly update_import_refresh_request_by_pk?: Maybe<ImportRefreshRequest>
  /** update multiples rows of table: "import_refresh_request" */
  readonly update_import_refresh_request_many?: Maybe<
    ReadonlyArray<Maybe<ImportRefreshRequestMutationResponse>>
  >
  /** update data of the table: "import_request" */
  readonly update_import_request?: Maybe<ImportRequestMutationResponse>
  /** update single row of the table: "import_request" */
  readonly update_import_request_by_pk?: Maybe<ImportRequest>
  /** update multiples rows of table: "import_request" */
  readonly update_import_request_many?: Maybe<ReadonlyArray<Maybe<ImportRequestMutationResponse>>>
  /** update data of the table: "invoice" */
  readonly update_invoice?: Maybe<InvoiceMutationResponse>
  /** update data of the table: "invoice_activity" */
  readonly update_invoice_activity?: Maybe<InvoiceActivityMutationResponse>
  /** update single row of the table: "invoice_activity" */
  readonly update_invoice_activity_by_pk?: Maybe<InvoiceActivity>
  /** update multiples rows of table: "invoice_activity" */
  readonly update_invoice_activity_many?: Maybe<
    ReadonlyArray<Maybe<InvoiceActivityMutationResponse>>
  >
  /** update data of the table: "invoice_activity_revision" */
  readonly update_invoice_activity_revision?: Maybe<InvoiceActivityRevisionMutationResponse>
  /** update single row of the table: "invoice_activity_revision" */
  readonly update_invoice_activity_revision_by_pk?: Maybe<InvoiceActivityRevision>
  /** update multiples rows of table: "invoice_activity_revision" */
  readonly update_invoice_activity_revision_many?: Maybe<
    ReadonlyArray<Maybe<InvoiceActivityRevisionMutationResponse>>
  >
  /** update data of the table: "invoice_booking" */
  readonly update_invoice_booking?: Maybe<InvoiceBookingMutationResponse>
  /** update single row of the table: "invoice_booking" */
  readonly update_invoice_booking_by_pk?: Maybe<InvoiceBooking>
  /** update multiples rows of table: "invoice_booking" */
  readonly update_invoice_booking_many?: Maybe<ReadonlyArray<Maybe<InvoiceBookingMutationResponse>>>
  /** update data of the table: "invoice_booking_revision" */
  readonly update_invoice_booking_revision?: Maybe<InvoiceBookingRevisionMutationResponse>
  /** update single row of the table: "invoice_booking_revision" */
  readonly update_invoice_booking_revision_by_pk?: Maybe<InvoiceBookingRevision>
  /** update multiples rows of table: "invoice_booking_revision" */
  readonly update_invoice_booking_revision_many?: Maybe<
    ReadonlyArray<Maybe<InvoiceBookingRevisionMutationResponse>>
  >
  /** update single row of the table: "invoice" */
  readonly update_invoice_by_pk?: Maybe<Invoice>
  /** update data of the table: "invoice_email" */
  readonly update_invoice_email?: Maybe<InvoiceEmailMutationResponse>
  /** update single row of the table: "invoice_email" */
  readonly update_invoice_email_by_pk?: Maybe<InvoiceEmail>
  /** update multiples rows of table: "invoice_email" */
  readonly update_invoice_email_many?: Maybe<ReadonlyArray<Maybe<InvoiceEmailMutationResponse>>>
  /** update multiples rows of table: "invoice" */
  readonly update_invoice_many?: Maybe<ReadonlyArray<Maybe<InvoiceMutationResponse>>>
  /** update data of the table: "invoice_revision" */
  readonly update_invoice_revision?: Maybe<InvoiceRevisionMutationResponse>
  /** update single row of the table: "invoice_revision" */
  readonly update_invoice_revision_by_pk?: Maybe<InvoiceRevision>
  /** update multiples rows of table: "invoice_revision" */
  readonly update_invoice_revision_many?: Maybe<
    ReadonlyArray<Maybe<InvoiceRevisionMutationResponse>>
  >
  /** update data of the table: "invoice_valuation" */
  readonly update_invoice_valuation?: Maybe<InvoiceValuationMutationResponse>
  /** update single row of the table: "invoice_valuation" */
  readonly update_invoice_valuation_by_pk?: Maybe<InvoiceValuation>
  /** update multiples rows of table: "invoice_valuation" */
  readonly update_invoice_valuation_many?: Maybe<
    ReadonlyArray<Maybe<InvoiceValuationMutationResponse>>
  >
  /** update data of the table: "invoice_valuation_revision" */
  readonly update_invoice_valuation_revision?: Maybe<InvoiceValuationRevisionMutationResponse>
  /** update single row of the table: "invoice_valuation_revision" */
  readonly update_invoice_valuation_revision_by_pk?: Maybe<InvoiceValuationRevision>
  /** update multiples rows of table: "invoice_valuation_revision" */
  readonly update_invoice_valuation_revision_many?: Maybe<
    ReadonlyArray<Maybe<InvoiceValuationRevisionMutationResponse>>
  >
  /** update data of the table: "kooptian" */
  readonly update_kooptian?: Maybe<KooptianMutationResponse>
  /** update single row of the table: "kooptian" */
  readonly update_kooptian_by_pk?: Maybe<Kooptian>
  /** update data of the table: "kooptian_event" */
  readonly update_kooptian_event?: Maybe<KooptianEventMutationResponse>
  /** update single row of the table: "kooptian_event" */
  readonly update_kooptian_event_by_pk?: Maybe<KooptianEvent>
  /** update multiples rows of table: "kooptian_event" */
  readonly update_kooptian_event_many?: Maybe<ReadonlyArray<Maybe<KooptianEventMutationResponse>>>
  /** update multiples rows of table: "kooptian" */
  readonly update_kooptian_many?: Maybe<ReadonlyArray<Maybe<KooptianMutationResponse>>>
  /** update data of the table: "kooptian_revision" */
  readonly update_kooptian_revision?: Maybe<KooptianRevisionMutationResponse>
  /** update single row of the table: "kooptian_revision" */
  readonly update_kooptian_revision_by_pk?: Maybe<KooptianRevision>
  /** update multiples rows of table: "kooptian_revision" */
  readonly update_kooptian_revision_many?: Maybe<
    ReadonlyArray<Maybe<KooptianRevisionMutationResponse>>
  >
  /** update data of the table: "realty" */
  readonly update_realty?: Maybe<RealtyMutationResponse>
  /** update single row of the table: "realty" */
  readonly update_realty_by_pk?: Maybe<Realty>
  /** update multiples rows of table: "realty" */
  readonly update_realty_many?: Maybe<ReadonlyArray<Maybe<RealtyMutationResponse>>>
  /** update data of the table: "realty_revision" */
  readonly update_realty_revision?: Maybe<RealtyRevisionMutationResponse>
  /** update single row of the table: "realty_revision" */
  readonly update_realty_revision_by_pk?: Maybe<RealtyRevision>
  /** update multiples rows of table: "realty_revision" */
  readonly update_realty_revision_many?: Maybe<ReadonlyArray<Maybe<RealtyRevisionMutationResponse>>>
  /** update data of the table: "req_rep_history" */
  readonly update_req_rep_history?: Maybe<ReqRepHistoryMutationResponse>
  /** update single row of the table: "req_rep_history" */
  readonly update_req_rep_history_by_pk?: Maybe<ReqRepHistory>
  /** update multiples rows of table: "req_rep_history" */
  readonly update_req_rep_history_many?: Maybe<ReadonlyArray<Maybe<ReqRepHistoryMutationResponse>>>
  /** update data of the table: "system_event" */
  readonly update_system_event?: Maybe<SystemEventMutationResponse>
  /** update single row of the table: "system_event" */
  readonly update_system_event_by_pk?: Maybe<SystemEvent>
  /** update multiples rows of table: "system_event" */
  readonly update_system_event_many?: Maybe<ReadonlyArray<Maybe<SystemEventMutationResponse>>>
  /** update data of the table: "time_zone" */
  readonly update_time_zone?: Maybe<TimeZoneMutationResponse>
  /** update single row of the table: "time_zone" */
  readonly update_time_zone_by_pk?: Maybe<TimeZone>
  /** update multiples rows of table: "time_zone" */
  readonly update_time_zone_many?: Maybe<ReadonlyArray<Maybe<TimeZoneMutationResponse>>>
  /** update data of the table: "vendor_import_state" */
  readonly update_vendor_import_state?: Maybe<VendorImportStateMutationResponse>
  /** update data of the table: "vendor_import_state_blob_revision" */
  readonly update_vendor_import_state_blob_revision?: Maybe<
    VendorImportStateBlobRevisionMutationResponse
  >
  /** update multiples rows of table: "vendor_import_state_blob_revision" */
  readonly update_vendor_import_state_blob_revision_many?: Maybe<
    ReadonlyArray<Maybe<VendorImportStateBlobRevisionMutationResponse>>
  >
  /** update single row of the table: "vendor_import_state" */
  readonly update_vendor_import_state_by_pk?: Maybe<VendorImportState>
  /** update multiples rows of table: "vendor_import_state" */
  readonly update_vendor_import_state_many?: Maybe<
    ReadonlyArray<Maybe<VendorImportStateMutationResponse>>
  >
}

/** mutation root */
export type MutationRootDeleteActivityArgs = {
  where: ActivityBoolExp
}

/** mutation root */
export type MutationRootDeleteActivityByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteActivityRevisionArgs = {
  where: ActivityRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteActivityRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteBookingArgs = {
  where: BookingBoolExp
}

/** mutation root */
export type MutationRootDeleteBookingByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteBookingRevisionArgs = {
  where: BookingRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteBookingRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteBookingValuationArgs = {
  where: BookingValuationBoolExp
}

/** mutation root */
export type MutationRootDeleteBookingValuationByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteBookingValuationRevisionArgs = {
  where: BookingValuationRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteBookingValuationRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteClientArgs = {
  where: ClientBoolExp
}

/** mutation root */
export type MutationRootDeleteClientByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteClientRevisionArgs = {
  where: ClientRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteClientRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteHostfullyBookingLeadArgs = {
  where: HostfullyBookingLeadBoolExp
}

/** mutation root */
export type MutationRootDeleteHostfullyBookingLeadByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteHostfullyBookingLeadRevisionArgs = {
  where: HostfullyBookingLeadRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteHostfullyBookingLeadRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteHostfullyBookingOrderArgs = {
  where: HostfullyBookingOrderBoolExp
}

/** mutation root */
export type MutationRootDeleteHostfullyBookingOrderByPkArgs = {
  hostfully_lead_id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteHostfullyBookingOrderRevisionArgs = {
  where: HostfullyBookingOrderRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteHostfullyBookingOrderRevisionByPkArgs = {
  hostfully_lead_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteHostfullyClientArgs = {
  where: HostfullyClientBoolExp
}

/** mutation root */
export type MutationRootDeleteHostfullyClientByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteHostfullyClientRevisionArgs = {
  where: HostfullyClientRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteHostfullyClientRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteHostfullyRealtyArgs = {
  where: HostfullyRealtyBoolExp
}

/** mutation root */
export type MutationRootDeleteHostfullyRealtyByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteHostfullyRealtyRevisionArgs = {
  where: HostfullyRealtyRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteHostfullyRealtyRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteImportRefreshHistoryArgs = {
  where: ImportRefreshHistoryBoolExp
}

/** mutation root */
export type MutationRootDeleteImportRefreshHistoryByPkArgs = {
  kooptian_id: Scalars["uuid"]
  vendor: Scalars["String"]
  vendor_key: Scalars["String"]
}

/** mutation root */
export type MutationRootDeleteImportRefreshRequestArgs = {
  where: ImportRefreshRequestBoolExp
}

/** mutation root */
export type MutationRootDeleteImportRefreshRequestByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteImportRequestArgs = {
  where: ImportRequestBoolExp
}

/** mutation root */
export type MutationRootDeleteImportRequestByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteInvoiceArgs = {
  where: InvoiceBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceActivityArgs = {
  where: InvoiceActivityBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceActivityByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteInvoiceActivityRevisionArgs = {
  where: InvoiceActivityRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceActivityRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteInvoiceBookingArgs = {
  where: InvoiceBookingBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceBookingByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteInvoiceBookingRevisionArgs = {
  where: InvoiceBookingRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceBookingRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteInvoiceByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteInvoiceEmailArgs = {
  where: InvoiceEmailBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceEmailByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteInvoiceRevisionArgs = {
  where: InvoiceRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteInvoiceValuationArgs = {
  where: InvoiceValuationBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceValuationByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteInvoiceValuationRevisionArgs = {
  where: InvoiceValuationRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteInvoiceValuationRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteKooptianArgs = {
  where: KooptianBoolExp
}

/** mutation root */
export type MutationRootDeleteKooptianByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteKooptianEventArgs = {
  where: KooptianEventBoolExp
}

/** mutation root */
export type MutationRootDeleteKooptianEventByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteKooptianRevisionArgs = {
  where: KooptianRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteKooptianRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteRealtyArgs = {
  where: RealtyBoolExp
}

/** mutation root */
export type MutationRootDeleteRealtyByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteRealtyRevisionArgs = {
  where: RealtyRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteRealtyRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

/** mutation root */
export type MutationRootDeleteReqRepHistoryArgs = {
  where: ReqRepHistoryBoolExp
}

/** mutation root */
export type MutationRootDeleteReqRepHistoryByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteSystemEventArgs = {
  where: SystemEventBoolExp
}

/** mutation root */
export type MutationRootDeleteSystemEventByPkArgs = {
  id: Scalars["uuid"]
}

/** mutation root */
export type MutationRootDeleteTimeZoneArgs = {
  where: TimeZoneBoolExp
}

/** mutation root */
export type MutationRootDeleteTimeZoneByPkArgs = {
  latitude: Scalars["numeric"]
  longitude: Scalars["numeric"]
}

/** mutation root */
export type MutationRootDeleteVendorImportStateArgs = {
  where: VendorImportStateBoolExp
}

/** mutation root */
export type MutationRootDeleteVendorImportStateBlobRevisionArgs = {
  where: VendorImportStateBlobRevisionBoolExp
}

/** mutation root */
export type MutationRootDeleteVendorImportStateByPkArgs = {
  vendor: Scalars["String"]
  vendor_key: Scalars["String"]
}

/** mutation root */
export type MutationRootInsertActivityArgs = {
  objects: ReadonlyArray<ActivityInsertInput>
  on_conflict?: Maybe<ActivityOnConflict>
}

/** mutation root */
export type MutationRootInsertActivityOneArgs = {
  object: ActivityInsertInput
  on_conflict?: Maybe<ActivityOnConflict>
}

/** mutation root */
export type MutationRootInsertActivityRevisionArgs = {
  objects: ReadonlyArray<ActivityRevisionInsertInput>
  on_conflict?: Maybe<ActivityRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertActivityRevisionOneArgs = {
  object: ActivityRevisionInsertInput
  on_conflict?: Maybe<ActivityRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertBookingArgs = {
  objects: ReadonlyArray<BookingInsertInput>
  on_conflict?: Maybe<BookingOnConflict>
}

/** mutation root */
export type MutationRootInsertBookingOneArgs = {
  object: BookingInsertInput
  on_conflict?: Maybe<BookingOnConflict>
}

/** mutation root */
export type MutationRootInsertBookingRevisionArgs = {
  objects: ReadonlyArray<BookingRevisionInsertInput>
  on_conflict?: Maybe<BookingRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertBookingRevisionOneArgs = {
  object: BookingRevisionInsertInput
  on_conflict?: Maybe<BookingRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertBookingValuationArgs = {
  objects: ReadonlyArray<BookingValuationInsertInput>
  on_conflict?: Maybe<BookingValuationOnConflict>
}

/** mutation root */
export type MutationRootInsertBookingValuationOneArgs = {
  object: BookingValuationInsertInput
  on_conflict?: Maybe<BookingValuationOnConflict>
}

/** mutation root */
export type MutationRootInsertBookingValuationRevisionArgs = {
  objects: ReadonlyArray<BookingValuationRevisionInsertInput>
  on_conflict?: Maybe<BookingValuationRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertBookingValuationRevisionOneArgs = {
  object: BookingValuationRevisionInsertInput
  on_conflict?: Maybe<BookingValuationRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertClientArgs = {
  objects: ReadonlyArray<ClientInsertInput>
  on_conflict?: Maybe<ClientOnConflict>
}

/** mutation root */
export type MutationRootInsertClientOneArgs = {
  object: ClientInsertInput
  on_conflict?: Maybe<ClientOnConflict>
}

/** mutation root */
export type MutationRootInsertClientRevisionArgs = {
  objects: ReadonlyArray<ClientRevisionInsertInput>
  on_conflict?: Maybe<ClientRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertClientRevisionOneArgs = {
  object: ClientRevisionInsertInput
  on_conflict?: Maybe<ClientRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyBookingLeadArgs = {
  objects: ReadonlyArray<HostfullyBookingLeadInsertInput>
  on_conflict?: Maybe<HostfullyBookingLeadOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyBookingLeadOneArgs = {
  object: HostfullyBookingLeadInsertInput
  on_conflict?: Maybe<HostfullyBookingLeadOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyBookingLeadRevisionArgs = {
  objects: ReadonlyArray<HostfullyBookingLeadRevisionInsertInput>
  on_conflict?: Maybe<HostfullyBookingLeadRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyBookingLeadRevisionOneArgs = {
  object: HostfullyBookingLeadRevisionInsertInput
  on_conflict?: Maybe<HostfullyBookingLeadRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyBookingOrderArgs = {
  objects: ReadonlyArray<HostfullyBookingOrderInsertInput>
  on_conflict?: Maybe<HostfullyBookingOrderOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyBookingOrderOneArgs = {
  object: HostfullyBookingOrderInsertInput
  on_conflict?: Maybe<HostfullyBookingOrderOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyBookingOrderRevisionArgs = {
  objects: ReadonlyArray<HostfullyBookingOrderRevisionInsertInput>
  on_conflict?: Maybe<HostfullyBookingOrderRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyBookingOrderRevisionOneArgs = {
  object: HostfullyBookingOrderRevisionInsertInput
  on_conflict?: Maybe<HostfullyBookingOrderRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyClientArgs = {
  objects: ReadonlyArray<HostfullyClientInsertInput>
  on_conflict?: Maybe<HostfullyClientOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyClientOneArgs = {
  object: HostfullyClientInsertInput
  on_conflict?: Maybe<HostfullyClientOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyClientRevisionArgs = {
  objects: ReadonlyArray<HostfullyClientRevisionInsertInput>
  on_conflict?: Maybe<HostfullyClientRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyClientRevisionOneArgs = {
  object: HostfullyClientRevisionInsertInput
  on_conflict?: Maybe<HostfullyClientRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyRealtyArgs = {
  objects: ReadonlyArray<HostfullyRealtyInsertInput>
  on_conflict?: Maybe<HostfullyRealtyOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyRealtyOneArgs = {
  object: HostfullyRealtyInsertInput
  on_conflict?: Maybe<HostfullyRealtyOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyRealtyRevisionArgs = {
  objects: ReadonlyArray<HostfullyRealtyRevisionInsertInput>
  on_conflict?: Maybe<HostfullyRealtyRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertHostfullyRealtyRevisionOneArgs = {
  object: HostfullyRealtyRevisionInsertInput
  on_conflict?: Maybe<HostfullyRealtyRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertImportRefreshHistoryArgs = {
  objects: ReadonlyArray<ImportRefreshHistoryInsertInput>
  on_conflict?: Maybe<ImportRefreshHistoryOnConflict>
}

/** mutation root */
export type MutationRootInsertImportRefreshHistoryOneArgs = {
  object: ImportRefreshHistoryInsertInput
  on_conflict?: Maybe<ImportRefreshHistoryOnConflict>
}

/** mutation root */
export type MutationRootInsertImportRefreshRequestArgs = {
  objects: ReadonlyArray<ImportRefreshRequestInsertInput>
  on_conflict?: Maybe<ImportRefreshRequestOnConflict>
}

/** mutation root */
export type MutationRootInsertImportRefreshRequestOneArgs = {
  object: ImportRefreshRequestInsertInput
  on_conflict?: Maybe<ImportRefreshRequestOnConflict>
}

/** mutation root */
export type MutationRootInsertImportRequestArgs = {
  objects: ReadonlyArray<ImportRequestInsertInput>
  on_conflict?: Maybe<ImportRequestOnConflict>
}

/** mutation root */
export type MutationRootInsertImportRequestOneArgs = {
  object: ImportRequestInsertInput
  on_conflict?: Maybe<ImportRequestOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceArgs = {
  objects: ReadonlyArray<InvoiceInsertInput>
  on_conflict?: Maybe<InvoiceOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceActivityArgs = {
  objects: ReadonlyArray<InvoiceActivityInsertInput>
  on_conflict?: Maybe<InvoiceActivityOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceActivityOneArgs = {
  object: InvoiceActivityInsertInput
  on_conflict?: Maybe<InvoiceActivityOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceActivityRevisionArgs = {
  objects: ReadonlyArray<InvoiceActivityRevisionInsertInput>
  on_conflict?: Maybe<InvoiceActivityRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceActivityRevisionOneArgs = {
  object: InvoiceActivityRevisionInsertInput
  on_conflict?: Maybe<InvoiceActivityRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceBookingArgs = {
  objects: ReadonlyArray<InvoiceBookingInsertInput>
  on_conflict?: Maybe<InvoiceBookingOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceBookingOneArgs = {
  object: InvoiceBookingInsertInput
  on_conflict?: Maybe<InvoiceBookingOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceBookingRevisionArgs = {
  objects: ReadonlyArray<InvoiceBookingRevisionInsertInput>
  on_conflict?: Maybe<InvoiceBookingRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceBookingRevisionOneArgs = {
  object: InvoiceBookingRevisionInsertInput
  on_conflict?: Maybe<InvoiceBookingRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceEmailArgs = {
  objects: ReadonlyArray<InvoiceEmailInsertInput>
  on_conflict?: Maybe<InvoiceEmailOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceEmailOneArgs = {
  object: InvoiceEmailInsertInput
  on_conflict?: Maybe<InvoiceEmailOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceOneArgs = {
  object: InvoiceInsertInput
  on_conflict?: Maybe<InvoiceOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceRevisionArgs = {
  objects: ReadonlyArray<InvoiceRevisionInsertInput>
  on_conflict?: Maybe<InvoiceRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceRevisionOneArgs = {
  object: InvoiceRevisionInsertInput
  on_conflict?: Maybe<InvoiceRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceValuationArgs = {
  objects: ReadonlyArray<InvoiceValuationInsertInput>
  on_conflict?: Maybe<InvoiceValuationOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceValuationOneArgs = {
  object: InvoiceValuationInsertInput
  on_conflict?: Maybe<InvoiceValuationOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceValuationRevisionArgs = {
  objects: ReadonlyArray<InvoiceValuationRevisionInsertInput>
  on_conflict?: Maybe<InvoiceValuationRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertInvoiceValuationRevisionOneArgs = {
  object: InvoiceValuationRevisionInsertInput
  on_conflict?: Maybe<InvoiceValuationRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertKooptianArgs = {
  objects: ReadonlyArray<KooptianInsertInput>
  on_conflict?: Maybe<KooptianOnConflict>
}

/** mutation root */
export type MutationRootInsertKooptianEventArgs = {
  objects: ReadonlyArray<KooptianEventInsertInput>
  on_conflict?: Maybe<KooptianEventOnConflict>
}

/** mutation root */
export type MutationRootInsertKooptianEventOneArgs = {
  object: KooptianEventInsertInput
  on_conflict?: Maybe<KooptianEventOnConflict>
}

/** mutation root */
export type MutationRootInsertKooptianOneArgs = {
  object: KooptianInsertInput
  on_conflict?: Maybe<KooptianOnConflict>
}

/** mutation root */
export type MutationRootInsertKooptianRevisionArgs = {
  objects: ReadonlyArray<KooptianRevisionInsertInput>
  on_conflict?: Maybe<KooptianRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertKooptianRevisionOneArgs = {
  object: KooptianRevisionInsertInput
  on_conflict?: Maybe<KooptianRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertRealtyArgs = {
  objects: ReadonlyArray<RealtyInsertInput>
  on_conflict?: Maybe<RealtyOnConflict>
}

/** mutation root */
export type MutationRootInsertRealtyOneArgs = {
  object: RealtyInsertInput
  on_conflict?: Maybe<RealtyOnConflict>
}

/** mutation root */
export type MutationRootInsertRealtyRevisionArgs = {
  objects: ReadonlyArray<RealtyRevisionInsertInput>
  on_conflict?: Maybe<RealtyRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertRealtyRevisionOneArgs = {
  object: RealtyRevisionInsertInput
  on_conflict?: Maybe<RealtyRevisionOnConflict>
}

/** mutation root */
export type MutationRootInsertReqRepHistoryArgs = {
  objects: ReadonlyArray<ReqRepHistoryInsertInput>
  on_conflict?: Maybe<ReqRepHistoryOnConflict>
}

/** mutation root */
export type MutationRootInsertReqRepHistoryOneArgs = {
  object: ReqRepHistoryInsertInput
  on_conflict?: Maybe<ReqRepHistoryOnConflict>
}

/** mutation root */
export type MutationRootInsertSystemEventArgs = {
  objects: ReadonlyArray<SystemEventInsertInput>
  on_conflict?: Maybe<SystemEventOnConflict>
}

/** mutation root */
export type MutationRootInsertSystemEventOneArgs = {
  object: SystemEventInsertInput
  on_conflict?: Maybe<SystemEventOnConflict>
}

/** mutation root */
export type MutationRootInsertTimeZoneArgs = {
  objects: ReadonlyArray<TimeZoneInsertInput>
  on_conflict?: Maybe<TimeZoneOnConflict>
}

/** mutation root */
export type MutationRootInsertTimeZoneOneArgs = {
  object: TimeZoneInsertInput
  on_conflict?: Maybe<TimeZoneOnConflict>
}

/** mutation root */
export type MutationRootInsertVendorImportStateArgs = {
  objects: ReadonlyArray<VendorImportStateInsertInput>
  on_conflict?: Maybe<VendorImportStateOnConflict>
}

/** mutation root */
export type MutationRootInsertVendorImportStateBlobRevisionArgs = {
  objects: ReadonlyArray<VendorImportStateBlobRevisionInsertInput>
}

/** mutation root */
export type MutationRootInsertVendorImportStateBlobRevisionOneArgs = {
  object: VendorImportStateBlobRevisionInsertInput
}

/** mutation root */
export type MutationRootInsertVendorImportStateOneArgs = {
  object: VendorImportStateInsertInput
  on_conflict?: Maybe<VendorImportStateOnConflict>
}

/** mutation root */
export type MutationRootUpdateActivityArgs = {
  _inc?: Maybe<ActivityIncInput>
  _set?: Maybe<ActivitySetInput>
  where: ActivityBoolExp
}

/** mutation root */
export type MutationRootUpdateActivityByPkArgs = {
  _inc?: Maybe<ActivityIncInput>
  _set?: Maybe<ActivitySetInput>
  pk_columns: ActivityPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateActivityManyArgs = {
  updates: ReadonlyArray<ActivityUpdates>
}

/** mutation root */
export type MutationRootUpdateActivityRevisionArgs = {
  _inc?: Maybe<ActivityRevisionIncInput>
  _set?: Maybe<ActivityRevisionSetInput>
  where: ActivityRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateActivityRevisionByPkArgs = {
  _inc?: Maybe<ActivityRevisionIncInput>
  _set?: Maybe<ActivityRevisionSetInput>
  pk_columns: ActivityRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateActivityRevisionManyArgs = {
  updates: ReadonlyArray<ActivityRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateBookingArgs = {
  _append?: Maybe<BookingAppendInput>
  _delete_at_path?: Maybe<BookingDeleteAtPathInput>
  _delete_elem?: Maybe<BookingDeleteElemInput>
  _delete_key?: Maybe<BookingDeleteKeyInput>
  _inc?: Maybe<BookingIncInput>
  _prepend?: Maybe<BookingPrependInput>
  _set?: Maybe<BookingSetInput>
  where: BookingBoolExp
}

/** mutation root */
export type MutationRootUpdateBookingByPkArgs = {
  _append?: Maybe<BookingAppendInput>
  _delete_at_path?: Maybe<BookingDeleteAtPathInput>
  _delete_elem?: Maybe<BookingDeleteElemInput>
  _delete_key?: Maybe<BookingDeleteKeyInput>
  _inc?: Maybe<BookingIncInput>
  _prepend?: Maybe<BookingPrependInput>
  _set?: Maybe<BookingSetInput>
  pk_columns: BookingPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateBookingManyArgs = {
  updates: ReadonlyArray<BookingUpdates>
}

/** mutation root */
export type MutationRootUpdateBookingRevisionArgs = {
  _append?: Maybe<BookingRevisionAppendInput>
  _delete_at_path?: Maybe<BookingRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<BookingRevisionDeleteElemInput>
  _delete_key?: Maybe<BookingRevisionDeleteKeyInput>
  _inc?: Maybe<BookingRevisionIncInput>
  _prepend?: Maybe<BookingRevisionPrependInput>
  _set?: Maybe<BookingRevisionSetInput>
  where: BookingRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateBookingRevisionByPkArgs = {
  _append?: Maybe<BookingRevisionAppendInput>
  _delete_at_path?: Maybe<BookingRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<BookingRevisionDeleteElemInput>
  _delete_key?: Maybe<BookingRevisionDeleteKeyInput>
  _inc?: Maybe<BookingRevisionIncInput>
  _prepend?: Maybe<BookingRevisionPrependInput>
  _set?: Maybe<BookingRevisionSetInput>
  pk_columns: BookingRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateBookingRevisionManyArgs = {
  updates: ReadonlyArray<BookingRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateBookingValuationArgs = {
  _append?: Maybe<BookingValuationAppendInput>
  _delete_at_path?: Maybe<BookingValuationDeleteAtPathInput>
  _delete_elem?: Maybe<BookingValuationDeleteElemInput>
  _delete_key?: Maybe<BookingValuationDeleteKeyInput>
  _prepend?: Maybe<BookingValuationPrependInput>
  _set?: Maybe<BookingValuationSetInput>
  where: BookingValuationBoolExp
}

/** mutation root */
export type MutationRootUpdateBookingValuationByPkArgs = {
  _append?: Maybe<BookingValuationAppendInput>
  _delete_at_path?: Maybe<BookingValuationDeleteAtPathInput>
  _delete_elem?: Maybe<BookingValuationDeleteElemInput>
  _delete_key?: Maybe<BookingValuationDeleteKeyInput>
  _prepend?: Maybe<BookingValuationPrependInput>
  _set?: Maybe<BookingValuationSetInput>
  pk_columns: BookingValuationPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateBookingValuationManyArgs = {
  updates: ReadonlyArray<BookingValuationUpdates>
}

/** mutation root */
export type MutationRootUpdateBookingValuationRevisionArgs = {
  _append?: Maybe<BookingValuationRevisionAppendInput>
  _delete_at_path?: Maybe<BookingValuationRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<BookingValuationRevisionDeleteElemInput>
  _delete_key?: Maybe<BookingValuationRevisionDeleteKeyInput>
  _inc?: Maybe<BookingValuationRevisionIncInput>
  _prepend?: Maybe<BookingValuationRevisionPrependInput>
  _set?: Maybe<BookingValuationRevisionSetInput>
  where: BookingValuationRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateBookingValuationRevisionByPkArgs = {
  _append?: Maybe<BookingValuationRevisionAppendInput>
  _delete_at_path?: Maybe<BookingValuationRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<BookingValuationRevisionDeleteElemInput>
  _delete_key?: Maybe<BookingValuationRevisionDeleteKeyInput>
  _inc?: Maybe<BookingValuationRevisionIncInput>
  _prepend?: Maybe<BookingValuationRevisionPrependInput>
  _set?: Maybe<BookingValuationRevisionSetInput>
  pk_columns: BookingValuationRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateBookingValuationRevisionManyArgs = {
  updates: ReadonlyArray<BookingValuationRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateClientArgs = {
  _append?: Maybe<ClientAppendInput>
  _delete_at_path?: Maybe<ClientDeleteAtPathInput>
  _delete_elem?: Maybe<ClientDeleteElemInput>
  _delete_key?: Maybe<ClientDeleteKeyInput>
  _inc?: Maybe<ClientIncInput>
  _prepend?: Maybe<ClientPrependInput>
  _set?: Maybe<ClientSetInput>
  where: ClientBoolExp
}

/** mutation root */
export type MutationRootUpdateClientByPkArgs = {
  _append?: Maybe<ClientAppendInput>
  _delete_at_path?: Maybe<ClientDeleteAtPathInput>
  _delete_elem?: Maybe<ClientDeleteElemInput>
  _delete_key?: Maybe<ClientDeleteKeyInput>
  _inc?: Maybe<ClientIncInput>
  _prepend?: Maybe<ClientPrependInput>
  _set?: Maybe<ClientSetInput>
  pk_columns: ClientPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateClientManyArgs = {
  updates: ReadonlyArray<ClientUpdates>
}

/** mutation root */
export type MutationRootUpdateClientRevisionArgs = {
  _append?: Maybe<ClientRevisionAppendInput>
  _delete_at_path?: Maybe<ClientRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<ClientRevisionDeleteElemInput>
  _delete_key?: Maybe<ClientRevisionDeleteKeyInput>
  _inc?: Maybe<ClientRevisionIncInput>
  _prepend?: Maybe<ClientRevisionPrependInput>
  _set?: Maybe<ClientRevisionSetInput>
  where: ClientRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateClientRevisionByPkArgs = {
  _append?: Maybe<ClientRevisionAppendInput>
  _delete_at_path?: Maybe<ClientRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<ClientRevisionDeleteElemInput>
  _delete_key?: Maybe<ClientRevisionDeleteKeyInput>
  _inc?: Maybe<ClientRevisionIncInput>
  _prepend?: Maybe<ClientRevisionPrependInput>
  _set?: Maybe<ClientRevisionSetInput>
  pk_columns: ClientRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateClientRevisionManyArgs = {
  updates: ReadonlyArray<ClientRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingLeadArgs = {
  _append?: Maybe<HostfullyBookingLeadAppendInput>
  _delete_at_path?: Maybe<HostfullyBookingLeadDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyBookingLeadDeleteElemInput>
  _delete_key?: Maybe<HostfullyBookingLeadDeleteKeyInput>
  _prepend?: Maybe<HostfullyBookingLeadPrependInput>
  _set?: Maybe<HostfullyBookingLeadSetInput>
  where: HostfullyBookingLeadBoolExp
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingLeadByPkArgs = {
  _append?: Maybe<HostfullyBookingLeadAppendInput>
  _delete_at_path?: Maybe<HostfullyBookingLeadDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyBookingLeadDeleteElemInput>
  _delete_key?: Maybe<HostfullyBookingLeadDeleteKeyInput>
  _prepend?: Maybe<HostfullyBookingLeadPrependInput>
  _set?: Maybe<HostfullyBookingLeadSetInput>
  pk_columns: HostfullyBookingLeadPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingLeadManyArgs = {
  updates: ReadonlyArray<HostfullyBookingLeadUpdates>
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingLeadRevisionArgs = {
  _append?: Maybe<HostfullyBookingLeadRevisionAppendInput>
  _delete_at_path?: Maybe<HostfullyBookingLeadRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyBookingLeadRevisionDeleteElemInput>
  _delete_key?: Maybe<HostfullyBookingLeadRevisionDeleteKeyInput>
  _inc?: Maybe<HostfullyBookingLeadRevisionIncInput>
  _prepend?: Maybe<HostfullyBookingLeadRevisionPrependInput>
  _set?: Maybe<HostfullyBookingLeadRevisionSetInput>
  where: HostfullyBookingLeadRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingLeadRevisionByPkArgs = {
  _append?: Maybe<HostfullyBookingLeadRevisionAppendInput>
  _delete_at_path?: Maybe<HostfullyBookingLeadRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyBookingLeadRevisionDeleteElemInput>
  _delete_key?: Maybe<HostfullyBookingLeadRevisionDeleteKeyInput>
  _inc?: Maybe<HostfullyBookingLeadRevisionIncInput>
  _prepend?: Maybe<HostfullyBookingLeadRevisionPrependInput>
  _set?: Maybe<HostfullyBookingLeadRevisionSetInput>
  pk_columns: HostfullyBookingLeadRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingLeadRevisionManyArgs = {
  updates: ReadonlyArray<HostfullyBookingLeadRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingOrderArgs = {
  _append?: Maybe<HostfullyBookingOrderAppendInput>
  _delete_at_path?: Maybe<HostfullyBookingOrderDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyBookingOrderDeleteElemInput>
  _delete_key?: Maybe<HostfullyBookingOrderDeleteKeyInput>
  _prepend?: Maybe<HostfullyBookingOrderPrependInput>
  _set?: Maybe<HostfullyBookingOrderSetInput>
  where: HostfullyBookingOrderBoolExp
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingOrderByPkArgs = {
  _append?: Maybe<HostfullyBookingOrderAppendInput>
  _delete_at_path?: Maybe<HostfullyBookingOrderDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyBookingOrderDeleteElemInput>
  _delete_key?: Maybe<HostfullyBookingOrderDeleteKeyInput>
  _prepend?: Maybe<HostfullyBookingOrderPrependInput>
  _set?: Maybe<HostfullyBookingOrderSetInput>
  pk_columns: HostfullyBookingOrderPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingOrderManyArgs = {
  updates: ReadonlyArray<HostfullyBookingOrderUpdates>
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingOrderRevisionArgs = {
  _append?: Maybe<HostfullyBookingOrderRevisionAppendInput>
  _delete_at_path?: Maybe<HostfullyBookingOrderRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyBookingOrderRevisionDeleteElemInput>
  _delete_key?: Maybe<HostfullyBookingOrderRevisionDeleteKeyInput>
  _inc?: Maybe<HostfullyBookingOrderRevisionIncInput>
  _prepend?: Maybe<HostfullyBookingOrderRevisionPrependInput>
  _set?: Maybe<HostfullyBookingOrderRevisionSetInput>
  where: HostfullyBookingOrderRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingOrderRevisionByPkArgs = {
  _append?: Maybe<HostfullyBookingOrderRevisionAppendInput>
  _delete_at_path?: Maybe<HostfullyBookingOrderRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyBookingOrderRevisionDeleteElemInput>
  _delete_key?: Maybe<HostfullyBookingOrderRevisionDeleteKeyInput>
  _inc?: Maybe<HostfullyBookingOrderRevisionIncInput>
  _prepend?: Maybe<HostfullyBookingOrderRevisionPrependInput>
  _set?: Maybe<HostfullyBookingOrderRevisionSetInput>
  pk_columns: HostfullyBookingOrderRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateHostfullyBookingOrderRevisionManyArgs = {
  updates: ReadonlyArray<HostfullyBookingOrderRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateHostfullyClientArgs = {
  _append?: Maybe<HostfullyClientAppendInput>
  _delete_at_path?: Maybe<HostfullyClientDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyClientDeleteElemInput>
  _delete_key?: Maybe<HostfullyClientDeleteKeyInput>
  _prepend?: Maybe<HostfullyClientPrependInput>
  _set?: Maybe<HostfullyClientSetInput>
  where: HostfullyClientBoolExp
}

/** mutation root */
export type MutationRootUpdateHostfullyClientByPkArgs = {
  _append?: Maybe<HostfullyClientAppendInput>
  _delete_at_path?: Maybe<HostfullyClientDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyClientDeleteElemInput>
  _delete_key?: Maybe<HostfullyClientDeleteKeyInput>
  _prepend?: Maybe<HostfullyClientPrependInput>
  _set?: Maybe<HostfullyClientSetInput>
  pk_columns: HostfullyClientPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateHostfullyClientManyArgs = {
  updates: ReadonlyArray<HostfullyClientUpdates>
}

/** mutation root */
export type MutationRootUpdateHostfullyClientRevisionArgs = {
  _append?: Maybe<HostfullyClientRevisionAppendInput>
  _delete_at_path?: Maybe<HostfullyClientRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyClientRevisionDeleteElemInput>
  _delete_key?: Maybe<HostfullyClientRevisionDeleteKeyInput>
  _inc?: Maybe<HostfullyClientRevisionIncInput>
  _prepend?: Maybe<HostfullyClientRevisionPrependInput>
  _set?: Maybe<HostfullyClientRevisionSetInput>
  where: HostfullyClientRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateHostfullyClientRevisionByPkArgs = {
  _append?: Maybe<HostfullyClientRevisionAppendInput>
  _delete_at_path?: Maybe<HostfullyClientRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyClientRevisionDeleteElemInput>
  _delete_key?: Maybe<HostfullyClientRevisionDeleteKeyInput>
  _inc?: Maybe<HostfullyClientRevisionIncInput>
  _prepend?: Maybe<HostfullyClientRevisionPrependInput>
  _set?: Maybe<HostfullyClientRevisionSetInput>
  pk_columns: HostfullyClientRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateHostfullyClientRevisionManyArgs = {
  updates: ReadonlyArray<HostfullyClientRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateHostfullyRealtyArgs = {
  _append?: Maybe<HostfullyRealtyAppendInput>
  _delete_at_path?: Maybe<HostfullyRealtyDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyRealtyDeleteElemInput>
  _delete_key?: Maybe<HostfullyRealtyDeleteKeyInput>
  _prepend?: Maybe<HostfullyRealtyPrependInput>
  _set?: Maybe<HostfullyRealtySetInput>
  where: HostfullyRealtyBoolExp
}

/** mutation root */
export type MutationRootUpdateHostfullyRealtyByPkArgs = {
  _append?: Maybe<HostfullyRealtyAppendInput>
  _delete_at_path?: Maybe<HostfullyRealtyDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyRealtyDeleteElemInput>
  _delete_key?: Maybe<HostfullyRealtyDeleteKeyInput>
  _prepend?: Maybe<HostfullyRealtyPrependInput>
  _set?: Maybe<HostfullyRealtySetInput>
  pk_columns: HostfullyRealtyPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateHostfullyRealtyManyArgs = {
  updates: ReadonlyArray<HostfullyRealtyUpdates>
}

/** mutation root */
export type MutationRootUpdateHostfullyRealtyRevisionArgs = {
  _append?: Maybe<HostfullyRealtyRevisionAppendInput>
  _delete_at_path?: Maybe<HostfullyRealtyRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyRealtyRevisionDeleteElemInput>
  _delete_key?: Maybe<HostfullyRealtyRevisionDeleteKeyInput>
  _inc?: Maybe<HostfullyRealtyRevisionIncInput>
  _prepend?: Maybe<HostfullyRealtyRevisionPrependInput>
  _set?: Maybe<HostfullyRealtyRevisionSetInput>
  where: HostfullyRealtyRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateHostfullyRealtyRevisionByPkArgs = {
  _append?: Maybe<HostfullyRealtyRevisionAppendInput>
  _delete_at_path?: Maybe<HostfullyRealtyRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<HostfullyRealtyRevisionDeleteElemInput>
  _delete_key?: Maybe<HostfullyRealtyRevisionDeleteKeyInput>
  _inc?: Maybe<HostfullyRealtyRevisionIncInput>
  _prepend?: Maybe<HostfullyRealtyRevisionPrependInput>
  _set?: Maybe<HostfullyRealtyRevisionSetInput>
  pk_columns: HostfullyRealtyRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateHostfullyRealtyRevisionManyArgs = {
  updates: ReadonlyArray<HostfullyRealtyRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateImportRefreshHistoryArgs = {
  _set?: Maybe<ImportRefreshHistorySetInput>
  where: ImportRefreshHistoryBoolExp
}

/** mutation root */
export type MutationRootUpdateImportRefreshHistoryByPkArgs = {
  _set?: Maybe<ImportRefreshHistorySetInput>
  pk_columns: ImportRefreshHistoryPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateImportRefreshHistoryManyArgs = {
  updates: ReadonlyArray<ImportRefreshHistoryUpdates>
}

/** mutation root */
export type MutationRootUpdateImportRefreshRequestArgs = {
  _set?: Maybe<ImportRefreshRequestSetInput>
  where: ImportRefreshRequestBoolExp
}

/** mutation root */
export type MutationRootUpdateImportRefreshRequestByPkArgs = {
  _set?: Maybe<ImportRefreshRequestSetInput>
  pk_columns: ImportRefreshRequestPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateImportRefreshRequestManyArgs = {
  updates: ReadonlyArray<ImportRefreshRequestUpdates>
}

/** mutation root */
export type MutationRootUpdateImportRequestArgs = {
  _append?: Maybe<ImportRequestAppendInput>
  _delete_at_path?: Maybe<ImportRequestDeleteAtPathInput>
  _delete_elem?: Maybe<ImportRequestDeleteElemInput>
  _delete_key?: Maybe<ImportRequestDeleteKeyInput>
  _inc?: Maybe<ImportRequestIncInput>
  _prepend?: Maybe<ImportRequestPrependInput>
  _set?: Maybe<ImportRequestSetInput>
  where: ImportRequestBoolExp
}

/** mutation root */
export type MutationRootUpdateImportRequestByPkArgs = {
  _append?: Maybe<ImportRequestAppendInput>
  _delete_at_path?: Maybe<ImportRequestDeleteAtPathInput>
  _delete_elem?: Maybe<ImportRequestDeleteElemInput>
  _delete_key?: Maybe<ImportRequestDeleteKeyInput>
  _inc?: Maybe<ImportRequestIncInput>
  _prepend?: Maybe<ImportRequestPrependInput>
  _set?: Maybe<ImportRequestSetInput>
  pk_columns: ImportRequestPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateImportRequestManyArgs = {
  updates: ReadonlyArray<ImportRequestUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceArgs = {
  _inc?: Maybe<InvoiceIncInput>
  _set?: Maybe<InvoiceSetInput>
  where: InvoiceBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceActivityArgs = {
  _inc?: Maybe<InvoiceActivityIncInput>
  _set?: Maybe<InvoiceActivitySetInput>
  where: InvoiceActivityBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceActivityByPkArgs = {
  _inc?: Maybe<InvoiceActivityIncInput>
  _set?: Maybe<InvoiceActivitySetInput>
  pk_columns: InvoiceActivityPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceActivityManyArgs = {
  updates: ReadonlyArray<InvoiceActivityUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceActivityRevisionArgs = {
  _inc?: Maybe<InvoiceActivityRevisionIncInput>
  _set?: Maybe<InvoiceActivityRevisionSetInput>
  where: InvoiceActivityRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceActivityRevisionByPkArgs = {
  _inc?: Maybe<InvoiceActivityRevisionIncInput>
  _set?: Maybe<InvoiceActivityRevisionSetInput>
  pk_columns: InvoiceActivityRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceActivityRevisionManyArgs = {
  updates: ReadonlyArray<InvoiceActivityRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceBookingArgs = {
  _inc?: Maybe<InvoiceBookingIncInput>
  _set?: Maybe<InvoiceBookingSetInput>
  where: InvoiceBookingBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceBookingByPkArgs = {
  _inc?: Maybe<InvoiceBookingIncInput>
  _set?: Maybe<InvoiceBookingSetInput>
  pk_columns: InvoiceBookingPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceBookingManyArgs = {
  updates: ReadonlyArray<InvoiceBookingUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceBookingRevisionArgs = {
  _inc?: Maybe<InvoiceBookingRevisionIncInput>
  _set?: Maybe<InvoiceBookingRevisionSetInput>
  where: InvoiceBookingRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceBookingRevisionByPkArgs = {
  _inc?: Maybe<InvoiceBookingRevisionIncInput>
  _set?: Maybe<InvoiceBookingRevisionSetInput>
  pk_columns: InvoiceBookingRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceBookingRevisionManyArgs = {
  updates: ReadonlyArray<InvoiceBookingRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceByPkArgs = {
  _inc?: Maybe<InvoiceIncInput>
  _set?: Maybe<InvoiceSetInput>
  pk_columns: InvoicePkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceEmailArgs = {
  _append?: Maybe<InvoiceEmailAppendInput>
  _delete_at_path?: Maybe<InvoiceEmailDeleteAtPathInput>
  _delete_elem?: Maybe<InvoiceEmailDeleteElemInput>
  _delete_key?: Maybe<InvoiceEmailDeleteKeyInput>
  _inc?: Maybe<InvoiceEmailIncInput>
  _prepend?: Maybe<InvoiceEmailPrependInput>
  _set?: Maybe<InvoiceEmailSetInput>
  where: InvoiceEmailBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceEmailByPkArgs = {
  _append?: Maybe<InvoiceEmailAppendInput>
  _delete_at_path?: Maybe<InvoiceEmailDeleteAtPathInput>
  _delete_elem?: Maybe<InvoiceEmailDeleteElemInput>
  _delete_key?: Maybe<InvoiceEmailDeleteKeyInput>
  _inc?: Maybe<InvoiceEmailIncInput>
  _prepend?: Maybe<InvoiceEmailPrependInput>
  _set?: Maybe<InvoiceEmailSetInput>
  pk_columns: InvoiceEmailPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceEmailManyArgs = {
  updates: ReadonlyArray<InvoiceEmailUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceManyArgs = {
  updates: ReadonlyArray<InvoiceUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceRevisionArgs = {
  _inc?: Maybe<InvoiceRevisionIncInput>
  _set?: Maybe<InvoiceRevisionSetInput>
  where: InvoiceRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceRevisionByPkArgs = {
  _inc?: Maybe<InvoiceRevisionIncInput>
  _set?: Maybe<InvoiceRevisionSetInput>
  pk_columns: InvoiceRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceRevisionManyArgs = {
  updates: ReadonlyArray<InvoiceRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceValuationArgs = {
  _append?: Maybe<InvoiceValuationAppendInput>
  _delete_at_path?: Maybe<InvoiceValuationDeleteAtPathInput>
  _delete_elem?: Maybe<InvoiceValuationDeleteElemInput>
  _delete_key?: Maybe<InvoiceValuationDeleteKeyInput>
  _prepend?: Maybe<InvoiceValuationPrependInput>
  _set?: Maybe<InvoiceValuationSetInput>
  where: InvoiceValuationBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceValuationByPkArgs = {
  _append?: Maybe<InvoiceValuationAppendInput>
  _delete_at_path?: Maybe<InvoiceValuationDeleteAtPathInput>
  _delete_elem?: Maybe<InvoiceValuationDeleteElemInput>
  _delete_key?: Maybe<InvoiceValuationDeleteKeyInput>
  _prepend?: Maybe<InvoiceValuationPrependInput>
  _set?: Maybe<InvoiceValuationSetInput>
  pk_columns: InvoiceValuationPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceValuationManyArgs = {
  updates: ReadonlyArray<InvoiceValuationUpdates>
}

/** mutation root */
export type MutationRootUpdateInvoiceValuationRevisionArgs = {
  _append?: Maybe<InvoiceValuationRevisionAppendInput>
  _delete_at_path?: Maybe<InvoiceValuationRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<InvoiceValuationRevisionDeleteElemInput>
  _delete_key?: Maybe<InvoiceValuationRevisionDeleteKeyInput>
  _inc?: Maybe<InvoiceValuationRevisionIncInput>
  _prepend?: Maybe<InvoiceValuationRevisionPrependInput>
  _set?: Maybe<InvoiceValuationRevisionSetInput>
  where: InvoiceValuationRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateInvoiceValuationRevisionByPkArgs = {
  _append?: Maybe<InvoiceValuationRevisionAppendInput>
  _delete_at_path?: Maybe<InvoiceValuationRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<InvoiceValuationRevisionDeleteElemInput>
  _delete_key?: Maybe<InvoiceValuationRevisionDeleteKeyInput>
  _inc?: Maybe<InvoiceValuationRevisionIncInput>
  _prepend?: Maybe<InvoiceValuationRevisionPrependInput>
  _set?: Maybe<InvoiceValuationRevisionSetInput>
  pk_columns: InvoiceValuationRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateInvoiceValuationRevisionManyArgs = {
  updates: ReadonlyArray<InvoiceValuationRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateKooptianArgs = {
  _append?: Maybe<KooptianAppendInput>
  _delete_at_path?: Maybe<KooptianDeleteAtPathInput>
  _delete_elem?: Maybe<KooptianDeleteElemInput>
  _delete_key?: Maybe<KooptianDeleteKeyInput>
  _prepend?: Maybe<KooptianPrependInput>
  _set?: Maybe<KooptianSetInput>
  where: KooptianBoolExp
}

/** mutation root */
export type MutationRootUpdateKooptianByPkArgs = {
  _append?: Maybe<KooptianAppendInput>
  _delete_at_path?: Maybe<KooptianDeleteAtPathInput>
  _delete_elem?: Maybe<KooptianDeleteElemInput>
  _delete_key?: Maybe<KooptianDeleteKeyInput>
  _prepend?: Maybe<KooptianPrependInput>
  _set?: Maybe<KooptianSetInput>
  pk_columns: KooptianPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateKooptianEventArgs = {
  _append?: Maybe<KooptianEventAppendInput>
  _delete_at_path?: Maybe<KooptianEventDeleteAtPathInput>
  _delete_elem?: Maybe<KooptianEventDeleteElemInput>
  _delete_key?: Maybe<KooptianEventDeleteKeyInput>
  _inc?: Maybe<KooptianEventIncInput>
  _prepend?: Maybe<KooptianEventPrependInput>
  _set?: Maybe<KooptianEventSetInput>
  where: KooptianEventBoolExp
}

/** mutation root */
export type MutationRootUpdateKooptianEventByPkArgs = {
  _append?: Maybe<KooptianEventAppendInput>
  _delete_at_path?: Maybe<KooptianEventDeleteAtPathInput>
  _delete_elem?: Maybe<KooptianEventDeleteElemInput>
  _delete_key?: Maybe<KooptianEventDeleteKeyInput>
  _inc?: Maybe<KooptianEventIncInput>
  _prepend?: Maybe<KooptianEventPrependInput>
  _set?: Maybe<KooptianEventSetInput>
  pk_columns: KooptianEventPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateKooptianEventManyArgs = {
  updates: ReadonlyArray<KooptianEventUpdates>
}

/** mutation root */
export type MutationRootUpdateKooptianManyArgs = {
  updates: ReadonlyArray<KooptianUpdates>
}

/** mutation root */
export type MutationRootUpdateKooptianRevisionArgs = {
  _append?: Maybe<KooptianRevisionAppendInput>
  _delete_at_path?: Maybe<KooptianRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<KooptianRevisionDeleteElemInput>
  _delete_key?: Maybe<KooptianRevisionDeleteKeyInput>
  _inc?: Maybe<KooptianRevisionIncInput>
  _prepend?: Maybe<KooptianRevisionPrependInput>
  _set?: Maybe<KooptianRevisionSetInput>
  where: KooptianRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateKooptianRevisionByPkArgs = {
  _append?: Maybe<KooptianRevisionAppendInput>
  _delete_at_path?: Maybe<KooptianRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<KooptianRevisionDeleteElemInput>
  _delete_key?: Maybe<KooptianRevisionDeleteKeyInput>
  _inc?: Maybe<KooptianRevisionIncInput>
  _prepend?: Maybe<KooptianRevisionPrependInput>
  _set?: Maybe<KooptianRevisionSetInput>
  pk_columns: KooptianRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateKooptianRevisionManyArgs = {
  updates: ReadonlyArray<KooptianRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateRealtyArgs = {
  _append?: Maybe<RealtyAppendInput>
  _delete_at_path?: Maybe<RealtyDeleteAtPathInput>
  _delete_elem?: Maybe<RealtyDeleteElemInput>
  _delete_key?: Maybe<RealtyDeleteKeyInput>
  _inc?: Maybe<RealtyIncInput>
  _prepend?: Maybe<RealtyPrependInput>
  _set?: Maybe<RealtySetInput>
  where: RealtyBoolExp
}

/** mutation root */
export type MutationRootUpdateRealtyByPkArgs = {
  _append?: Maybe<RealtyAppendInput>
  _delete_at_path?: Maybe<RealtyDeleteAtPathInput>
  _delete_elem?: Maybe<RealtyDeleteElemInput>
  _delete_key?: Maybe<RealtyDeleteKeyInput>
  _inc?: Maybe<RealtyIncInput>
  _prepend?: Maybe<RealtyPrependInput>
  _set?: Maybe<RealtySetInput>
  pk_columns: RealtyPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateRealtyManyArgs = {
  updates: ReadonlyArray<RealtyUpdates>
}

/** mutation root */
export type MutationRootUpdateRealtyRevisionArgs = {
  _append?: Maybe<RealtyRevisionAppendInput>
  _delete_at_path?: Maybe<RealtyRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<RealtyRevisionDeleteElemInput>
  _delete_key?: Maybe<RealtyRevisionDeleteKeyInput>
  _inc?: Maybe<RealtyRevisionIncInput>
  _prepend?: Maybe<RealtyRevisionPrependInput>
  _set?: Maybe<RealtyRevisionSetInput>
  where: RealtyRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateRealtyRevisionByPkArgs = {
  _append?: Maybe<RealtyRevisionAppendInput>
  _delete_at_path?: Maybe<RealtyRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<RealtyRevisionDeleteElemInput>
  _delete_key?: Maybe<RealtyRevisionDeleteKeyInput>
  _inc?: Maybe<RealtyRevisionIncInput>
  _prepend?: Maybe<RealtyRevisionPrependInput>
  _set?: Maybe<RealtyRevisionSetInput>
  pk_columns: RealtyRevisionPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateRealtyRevisionManyArgs = {
  updates: ReadonlyArray<RealtyRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateReqRepHistoryArgs = {
  _set?: Maybe<ReqRepHistorySetInput>
  where: ReqRepHistoryBoolExp
}

/** mutation root */
export type MutationRootUpdateReqRepHistoryByPkArgs = {
  _set?: Maybe<ReqRepHistorySetInput>
  pk_columns: ReqRepHistoryPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateReqRepHistoryManyArgs = {
  updates: ReadonlyArray<ReqRepHistoryUpdates>
}

/** mutation root */
export type MutationRootUpdateSystemEventArgs = {
  _append?: Maybe<SystemEventAppendInput>
  _delete_at_path?: Maybe<SystemEventDeleteAtPathInput>
  _delete_elem?: Maybe<SystemEventDeleteElemInput>
  _delete_key?: Maybe<SystemEventDeleteKeyInput>
  _inc?: Maybe<SystemEventIncInput>
  _prepend?: Maybe<SystemEventPrependInput>
  _set?: Maybe<SystemEventSetInput>
  where: SystemEventBoolExp
}

/** mutation root */
export type MutationRootUpdateSystemEventByPkArgs = {
  _append?: Maybe<SystemEventAppendInput>
  _delete_at_path?: Maybe<SystemEventDeleteAtPathInput>
  _delete_elem?: Maybe<SystemEventDeleteElemInput>
  _delete_key?: Maybe<SystemEventDeleteKeyInput>
  _inc?: Maybe<SystemEventIncInput>
  _prepend?: Maybe<SystemEventPrependInput>
  _set?: Maybe<SystemEventSetInput>
  pk_columns: SystemEventPkColumnsInput
}

/** mutation root */
export type MutationRootUpdateSystemEventManyArgs = {
  updates: ReadonlyArray<SystemEventUpdates>
}

/** mutation root */
export type MutationRootUpdateTimeZoneArgs = {
  _inc?: Maybe<TimeZoneIncInput>
  _set?: Maybe<TimeZoneSetInput>
  where: TimeZoneBoolExp
}

/** mutation root */
export type MutationRootUpdateTimeZoneByPkArgs = {
  _inc?: Maybe<TimeZoneIncInput>
  _set?: Maybe<TimeZoneSetInput>
  pk_columns: TimeZonePkColumnsInput
}

/** mutation root */
export type MutationRootUpdateTimeZoneManyArgs = {
  updates: ReadonlyArray<TimeZoneUpdates>
}

/** mutation root */
export type MutationRootUpdateVendorImportStateArgs = {
  _append?: Maybe<VendorImportStateAppendInput>
  _delete_at_path?: Maybe<VendorImportStateDeleteAtPathInput>
  _delete_elem?: Maybe<VendorImportStateDeleteElemInput>
  _delete_key?: Maybe<VendorImportStateDeleteKeyInput>
  _inc?: Maybe<VendorImportStateIncInput>
  _prepend?: Maybe<VendorImportStatePrependInput>
  _set?: Maybe<VendorImportStateSetInput>
  where: VendorImportStateBoolExp
}

/** mutation root */
export type MutationRootUpdateVendorImportStateBlobRevisionArgs = {
  _append?: Maybe<VendorImportStateBlobRevisionAppendInput>
  _delete_at_path?: Maybe<VendorImportStateBlobRevisionDeleteAtPathInput>
  _delete_elem?: Maybe<VendorImportStateBlobRevisionDeleteElemInput>
  _delete_key?: Maybe<VendorImportStateBlobRevisionDeleteKeyInput>
  _inc?: Maybe<VendorImportStateBlobRevisionIncInput>
  _prepend?: Maybe<VendorImportStateBlobRevisionPrependInput>
  _set?: Maybe<VendorImportStateBlobRevisionSetInput>
  where: VendorImportStateBlobRevisionBoolExp
}

/** mutation root */
export type MutationRootUpdateVendorImportStateBlobRevisionManyArgs = {
  updates: ReadonlyArray<VendorImportStateBlobRevisionUpdates>
}

/** mutation root */
export type MutationRootUpdateVendorImportStateByPkArgs = {
  _append?: Maybe<VendorImportStateAppendInput>
  _delete_at_path?: Maybe<VendorImportStateDeleteAtPathInput>
  _delete_elem?: Maybe<VendorImportStateDeleteElemInput>
  _delete_key?: Maybe<VendorImportStateDeleteKeyInput>
  _inc?: Maybe<VendorImportStateIncInput>
  _prepend?: Maybe<VendorImportStatePrependInput>
  _set?: Maybe<VendorImportStateSetInput>
  pk_columns: VendorImportStatePkColumnsInput
}

/** mutation root */
export type MutationRootUpdateVendorImportStateManyArgs = {
  updates: ReadonlyArray<VendorImportStateUpdates>
}

/** Boolean expression to compare columns of type "numeric". All fields are combined with logical 'AND'. */
export type NumericComparisonExp = {
  readonly _eq?: Maybe<Scalars["numeric"]>
  readonly _gt?: Maybe<Scalars["numeric"]>
  readonly _gte?: Maybe<Scalars["numeric"]>
  readonly _in?: Maybe<ReadonlyArray<Scalars["numeric"]>>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  readonly _lt?: Maybe<Scalars["numeric"]>
  readonly _lte?: Maybe<Scalars["numeric"]>
  readonly _neq?: Maybe<Scalars["numeric"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["numeric"]>>
}

/** column ordering options */
export enum OrderBy {
  /** in ascending order, nulls last */
  Asc = "asc",
  /** in ascending order, nulls first */
  AscNullsFirst = "asc_nulls_first",
  /** in ascending order, nulls last */
  AscNullsLast = "asc_nulls_last",
  /** in descending order, nulls first */
  Desc = "desc",
  /** in descending order, nulls first */
  DescNullsFirst = "desc_nulls_first",
  /** in descending order, nulls last */
  DescNullsLast = "desc_nulls_last",
}

export type QueryRoot = {
  readonly __typename?: "query_root"
  /** fetch data from the table: "activity" */
  readonly activity: ReadonlyArray<Activity>
  /** fetch aggregated fields from the table: "activity" */
  readonly activity_aggregate: ActivityAggregate
  /** fetch data from the table: "activity" using primary key columns */
  readonly activity_by_pk?: Maybe<Activity>
  /** fetch data from the table: "activity_revision" */
  readonly activity_revision: ReadonlyArray<ActivityRevision>
  /** fetch aggregated fields from the table: "activity_revision" */
  readonly activity_revision_aggregate: ActivityRevisionAggregate
  /** fetch data from the table: "activity_revision" using primary key columns */
  readonly activity_revision_by_pk?: Maybe<ActivityRevision>
  /** fetch data from the table: "booking" */
  readonly booking: ReadonlyArray<Booking>
  /** fetch aggregated fields from the table: "booking" */
  readonly booking_aggregate: BookingAggregate
  /** fetch data from the table: "booking" using primary key columns */
  readonly booking_by_pk?: Maybe<Booking>
  /** fetch data from the table: "booking_revision" */
  readonly booking_revision: ReadonlyArray<BookingRevision>
  /** fetch aggregated fields from the table: "booking_revision" */
  readonly booking_revision_aggregate: BookingRevisionAggregate
  /** fetch data from the table: "booking_revision" using primary key columns */
  readonly booking_revision_by_pk?: Maybe<BookingRevision>
  /** fetch data from the table: "booking_valuation" */
  readonly booking_valuation: ReadonlyArray<BookingValuation>
  /** fetch aggregated fields from the table: "booking_valuation" */
  readonly booking_valuation_aggregate: BookingValuationAggregate
  /** fetch data from the table: "booking_valuation" using primary key columns */
  readonly booking_valuation_by_pk?: Maybe<BookingValuation>
  /** fetch data from the table: "booking_valuation_revision" */
  readonly booking_valuation_revision: ReadonlyArray<BookingValuationRevision>
  /** fetch aggregated fields from the table: "booking_valuation_revision" */
  readonly booking_valuation_revision_aggregate: BookingValuationRevisionAggregate
  /** fetch data from the table: "booking_valuation_revision" using primary key columns */
  readonly booking_valuation_revision_by_pk?: Maybe<BookingValuationRevision>
  /** fetch data from the table: "client" */
  readonly client: ReadonlyArray<Client>
  /** fetch aggregated fields from the table: "client" */
  readonly client_aggregate: ClientAggregate
  /** fetch data from the table: "client" using primary key columns */
  readonly client_by_pk?: Maybe<Client>
  /** fetch data from the table: "client_revision" */
  readonly client_revision: ReadonlyArray<ClientRevision>
  /** fetch aggregated fields from the table: "client_revision" */
  readonly client_revision_aggregate: ClientRevisionAggregate
  /** fetch data from the table: "client_revision" using primary key columns */
  readonly client_revision_by_pk?: Maybe<ClientRevision>
  /** fetch data from the table: "hostfully_booking_lead" */
  readonly hostfully_booking_lead: ReadonlyArray<HostfullyBookingLead>
  /** fetch aggregated fields from the table: "hostfully_booking_lead" */
  readonly hostfully_booking_lead_aggregate: HostfullyBookingLeadAggregate
  /** fetch data from the table: "hostfully_booking_lead" using primary key columns */
  readonly hostfully_booking_lead_by_pk?: Maybe<HostfullyBookingLead>
  /** fetch data from the table: "hostfully_booking_lead_revision" */
  readonly hostfully_booking_lead_revision: ReadonlyArray<HostfullyBookingLeadRevision>
  /** fetch aggregated fields from the table: "hostfully_booking_lead_revision" */
  readonly hostfully_booking_lead_revision_aggregate: HostfullyBookingLeadRevisionAggregate
  /** fetch data from the table: "hostfully_booking_lead_revision" using primary key columns */
  readonly hostfully_booking_lead_revision_by_pk?: Maybe<HostfullyBookingLeadRevision>
  /** fetch data from the table: "hostfully_booking_order" */
  readonly hostfully_booking_order: ReadonlyArray<HostfullyBookingOrder>
  /** fetch aggregated fields from the table: "hostfully_booking_order" */
  readonly hostfully_booking_order_aggregate: HostfullyBookingOrderAggregate
  /** fetch data from the table: "hostfully_booking_order" using primary key columns */
  readonly hostfully_booking_order_by_pk?: Maybe<HostfullyBookingOrder>
  /** fetch data from the table: "hostfully_booking_order_revision" */
  readonly hostfully_booking_order_revision: ReadonlyArray<HostfullyBookingOrderRevision>
  /** fetch aggregated fields from the table: "hostfully_booking_order_revision" */
  readonly hostfully_booking_order_revision_aggregate: HostfullyBookingOrderRevisionAggregate
  /** fetch data from the table: "hostfully_booking_order_revision" using primary key columns */
  readonly hostfully_booking_order_revision_by_pk?: Maybe<HostfullyBookingOrderRevision>
  /** fetch data from the table: "hostfully_client" */
  readonly hostfully_client: ReadonlyArray<HostfullyClient>
  /** fetch aggregated fields from the table: "hostfully_client" */
  readonly hostfully_client_aggregate: HostfullyClientAggregate
  /** fetch data from the table: "hostfully_client" using primary key columns */
  readonly hostfully_client_by_pk?: Maybe<HostfullyClient>
  /** fetch data from the table: "hostfully_client_revision" */
  readonly hostfully_client_revision: ReadonlyArray<HostfullyClientRevision>
  /** fetch aggregated fields from the table: "hostfully_client_revision" */
  readonly hostfully_client_revision_aggregate: HostfullyClientRevisionAggregate
  /** fetch data from the table: "hostfully_client_revision" using primary key columns */
  readonly hostfully_client_revision_by_pk?: Maybe<HostfullyClientRevision>
  /** fetch data from the table: "hostfully_realty" */
  readonly hostfully_realty: ReadonlyArray<HostfullyRealty>
  /** fetch aggregated fields from the table: "hostfully_realty" */
  readonly hostfully_realty_aggregate: HostfullyRealtyAggregate
  /** fetch data from the table: "hostfully_realty" using primary key columns */
  readonly hostfully_realty_by_pk?: Maybe<HostfullyRealty>
  /** fetch data from the table: "hostfully_realty_revision" */
  readonly hostfully_realty_revision: ReadonlyArray<HostfullyRealtyRevision>
  /** fetch aggregated fields from the table: "hostfully_realty_revision" */
  readonly hostfully_realty_revision_aggregate: HostfullyRealtyRevisionAggregate
  /** fetch data from the table: "hostfully_realty_revision" using primary key columns */
  readonly hostfully_realty_revision_by_pk?: Maybe<HostfullyRealtyRevision>
  /** fetch data from the table: "import_refresh_history" */
  readonly import_refresh_history: ReadonlyArray<ImportRefreshHistory>
  /** fetch aggregated fields from the table: "import_refresh_history" */
  readonly import_refresh_history_aggregate: ImportRefreshHistoryAggregate
  /** fetch data from the table: "import_refresh_history" using primary key columns */
  readonly import_refresh_history_by_pk?: Maybe<ImportRefreshHistory>
  /** fetch data from the table: "import_refresh_request" */
  readonly import_refresh_request: ReadonlyArray<ImportRefreshRequest>
  /** fetch aggregated fields from the table: "import_refresh_request" */
  readonly import_refresh_request_aggregate: ImportRefreshRequestAggregate
  /** fetch data from the table: "import_refresh_request" using primary key columns */
  readonly import_refresh_request_by_pk?: Maybe<ImportRefreshRequest>
  /** fetch data from the table: "import_request" */
  readonly import_request: ReadonlyArray<ImportRequest>
  /** fetch aggregated fields from the table: "import_request" */
  readonly import_request_aggregate: ImportRequestAggregate
  /** fetch data from the table: "import_request" using primary key columns */
  readonly import_request_by_pk?: Maybe<ImportRequest>
  /** fetch data from the table: "invoice" */
  readonly invoice: ReadonlyArray<Invoice>
  /** fetch data from the table: "invoice_activity" */
  readonly invoice_activity: ReadonlyArray<InvoiceActivity>
  /** fetch aggregated fields from the table: "invoice_activity" */
  readonly invoice_activity_aggregate: InvoiceActivityAggregate
  /** fetch data from the table: "invoice_activity" using primary key columns */
  readonly invoice_activity_by_pk?: Maybe<InvoiceActivity>
  /** fetch data from the table: "invoice_activity_revision" */
  readonly invoice_activity_revision: ReadonlyArray<InvoiceActivityRevision>
  /** fetch aggregated fields from the table: "invoice_activity_revision" */
  readonly invoice_activity_revision_aggregate: InvoiceActivityRevisionAggregate
  /** fetch data from the table: "invoice_activity_revision" using primary key columns */
  readonly invoice_activity_revision_by_pk?: Maybe<InvoiceActivityRevision>
  /** fetch aggregated fields from the table: "invoice" */
  readonly invoice_aggregate: InvoiceAggregate
  /** fetch data from the table: "invoice_booking" */
  readonly invoice_booking: ReadonlyArray<InvoiceBooking>
  /** fetch aggregated fields from the table: "invoice_booking" */
  readonly invoice_booking_aggregate: InvoiceBookingAggregate
  /** fetch data from the table: "invoice_booking" using primary key columns */
  readonly invoice_booking_by_pk?: Maybe<InvoiceBooking>
  /** fetch data from the table: "invoice_booking_revision" */
  readonly invoice_booking_revision: ReadonlyArray<InvoiceBookingRevision>
  /** fetch aggregated fields from the table: "invoice_booking_revision" */
  readonly invoice_booking_revision_aggregate: InvoiceBookingRevisionAggregate
  /** fetch data from the table: "invoice_booking_revision" using primary key columns */
  readonly invoice_booking_revision_by_pk?: Maybe<InvoiceBookingRevision>
  /** fetch data from the table: "invoice" using primary key columns */
  readonly invoice_by_pk?: Maybe<Invoice>
  /** fetch data from the table: "invoice_email" */
  readonly invoice_email: ReadonlyArray<InvoiceEmail>
  /** fetch aggregated fields from the table: "invoice_email" */
  readonly invoice_email_aggregate: InvoiceEmailAggregate
  /** fetch data from the table: "invoice_email" using primary key columns */
  readonly invoice_email_by_pk?: Maybe<InvoiceEmail>
  /** fetch data from the table: "invoice_revision" */
  readonly invoice_revision: ReadonlyArray<InvoiceRevision>
  /** fetch aggregated fields from the table: "invoice_revision" */
  readonly invoice_revision_aggregate: InvoiceRevisionAggregate
  /** fetch data from the table: "invoice_revision" using primary key columns */
  readonly invoice_revision_by_pk?: Maybe<InvoiceRevision>
  /** fetch data from the table: "invoice_valuation" */
  readonly invoice_valuation: ReadonlyArray<InvoiceValuation>
  /** fetch aggregated fields from the table: "invoice_valuation" */
  readonly invoice_valuation_aggregate: InvoiceValuationAggregate
  /** fetch data from the table: "invoice_valuation" using primary key columns */
  readonly invoice_valuation_by_pk?: Maybe<InvoiceValuation>
  /** fetch data from the table: "invoice_valuation_revision" */
  readonly invoice_valuation_revision: ReadonlyArray<InvoiceValuationRevision>
  /** fetch aggregated fields from the table: "invoice_valuation_revision" */
  readonly invoice_valuation_revision_aggregate: InvoiceValuationRevisionAggregate
  /** fetch data from the table: "invoice_valuation_revision" using primary key columns */
  readonly invoice_valuation_revision_by_pk?: Maybe<InvoiceValuationRevision>
  /** fetch data from the table: "kooptian" */
  readonly kooptian: ReadonlyArray<Kooptian>
  /** fetch aggregated fields from the table: "kooptian" */
  readonly kooptian_aggregate: KooptianAggregate
  /** fetch data from the table: "kooptian" using primary key columns */
  readonly kooptian_by_pk?: Maybe<Kooptian>
  /** fetch data from the table: "kooptian_event" */
  readonly kooptian_event: ReadonlyArray<KooptianEvent>
  /** fetch aggregated fields from the table: "kooptian_event" */
  readonly kooptian_event_aggregate: KooptianEventAggregate
  /** fetch data from the table: "kooptian_event" using primary key columns */
  readonly kooptian_event_by_pk?: Maybe<KooptianEvent>
  /** fetch data from the table: "kooptian_revision" */
  readonly kooptian_revision: ReadonlyArray<KooptianRevision>
  /** fetch aggregated fields from the table: "kooptian_revision" */
  readonly kooptian_revision_aggregate: KooptianRevisionAggregate
  /** fetch data from the table: "kooptian_revision" using primary key columns */
  readonly kooptian_revision_by_pk?: Maybe<KooptianRevision>
  /** fetch data from the table: "realty" */
  readonly realty: ReadonlyArray<Realty>
  /** fetch aggregated fields from the table: "realty" */
  readonly realty_aggregate: RealtyAggregate
  /** fetch data from the table: "realty" using primary key columns */
  readonly realty_by_pk?: Maybe<Realty>
  /** fetch data from the table: "realty_revision" */
  readonly realty_revision: ReadonlyArray<RealtyRevision>
  /** fetch aggregated fields from the table: "realty_revision" */
  readonly realty_revision_aggregate: RealtyRevisionAggregate
  /** fetch data from the table: "realty_revision" using primary key columns */
  readonly realty_revision_by_pk?: Maybe<RealtyRevision>
  /** fetch data from the table: "req_rep_history" */
  readonly req_rep_history: ReadonlyArray<ReqRepHistory>
  /** fetch aggregated fields from the table: "req_rep_history" */
  readonly req_rep_history_aggregate: ReqRepHistoryAggregate
  /** fetch data from the table: "req_rep_history" using primary key columns */
  readonly req_rep_history_by_pk?: Maybe<ReqRepHistory>
  /** fetch data from the table: "system_event" */
  readonly system_event: ReadonlyArray<SystemEvent>
  /** fetch aggregated fields from the table: "system_event" */
  readonly system_event_aggregate: SystemEventAggregate
  /** fetch data from the table: "system_event" using primary key columns */
  readonly system_event_by_pk?: Maybe<SystemEvent>
  /** fetch data from the table: "time_zone" */
  readonly time_zone: ReadonlyArray<TimeZone>
  /** fetch aggregated fields from the table: "time_zone" */
  readonly time_zone_aggregate: TimeZoneAggregate
  /** fetch data from the table: "time_zone" using primary key columns */
  readonly time_zone_by_pk?: Maybe<TimeZone>
  /** fetch data from the table: "vendor_import_state" */
  readonly vendor_import_state: ReadonlyArray<VendorImportState>
  /** fetch aggregated fields from the table: "vendor_import_state" */
  readonly vendor_import_state_aggregate: VendorImportStateAggregate
  /** fetch data from the table: "vendor_import_state_blob_revision" */
  readonly vendor_import_state_blob_revision: ReadonlyArray<VendorImportStateBlobRevision>
  /** fetch aggregated fields from the table: "vendor_import_state_blob_revision" */
  readonly vendor_import_state_blob_revision_aggregate: VendorImportStateBlobRevisionAggregate
  /** fetch data from the table: "vendor_import_state" using primary key columns */
  readonly vendor_import_state_by_pk?: Maybe<VendorImportState>
}

export type QueryRootActivityArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

export type QueryRootActivityAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

export type QueryRootActivityByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootActivityRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityRevisionOrderBy>>
  where?: Maybe<ActivityRevisionBoolExp>
}

export type QueryRootActivityRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityRevisionOrderBy>>
  where?: Maybe<ActivityRevisionBoolExp>
}

export type QueryRootActivityRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootBookingArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

export type QueryRootBookingAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

export type QueryRootBookingByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootBookingRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

export type QueryRootBookingRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

export type QueryRootBookingRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootBookingValuationArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationOrderBy>>
  where?: Maybe<BookingValuationBoolExp>
}

export type QueryRootBookingValuationAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationOrderBy>>
  where?: Maybe<BookingValuationBoolExp>
}

export type QueryRootBookingValuationByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootBookingValuationRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationRevisionOrderBy>>
  where?: Maybe<BookingValuationRevisionBoolExp>
}

export type QueryRootBookingValuationRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationRevisionOrderBy>>
  where?: Maybe<BookingValuationRevisionBoolExp>
}

export type QueryRootBookingValuationRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootClientArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientOrderBy>>
  where?: Maybe<ClientBoolExp>
}

export type QueryRootClientAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientOrderBy>>
  where?: Maybe<ClientBoolExp>
}

export type QueryRootClientByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootClientRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientRevisionOrderBy>>
  where?: Maybe<ClientRevisionBoolExp>
}

export type QueryRootClientRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientRevisionOrderBy>>
  where?: Maybe<ClientRevisionBoolExp>
}

export type QueryRootClientRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootHostfullyBookingLeadArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingLeadSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingLeadOrderBy>>
  where?: Maybe<HostfullyBookingLeadBoolExp>
}

export type QueryRootHostfullyBookingLeadAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingLeadSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingLeadOrderBy>>
  where?: Maybe<HostfullyBookingLeadBoolExp>
}

export type QueryRootHostfullyBookingLeadByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

export type QueryRootHostfullyBookingLeadRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionOrderBy>>
  where?: Maybe<HostfullyBookingLeadRevisionBoolExp>
}

export type QueryRootHostfullyBookingLeadRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionOrderBy>>
  where?: Maybe<HostfullyBookingLeadRevisionBoolExp>
}

export type QueryRootHostfullyBookingLeadRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootHostfullyBookingOrderArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingOrderSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingOrderOrderBy>>
  where?: Maybe<HostfullyBookingOrderBoolExp>
}

export type QueryRootHostfullyBookingOrderAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingOrderSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingOrderOrderBy>>
  where?: Maybe<HostfullyBookingOrderBoolExp>
}

export type QueryRootHostfullyBookingOrderByPkArgs = {
  hostfully_lead_id: Scalars["uuid"]
}

export type QueryRootHostfullyBookingOrderRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionOrderBy>>
  where?: Maybe<HostfullyBookingOrderRevisionBoolExp>
}

export type QueryRootHostfullyBookingOrderRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionOrderBy>>
  where?: Maybe<HostfullyBookingOrderRevisionBoolExp>
}

export type QueryRootHostfullyBookingOrderRevisionByPkArgs = {
  hostfully_lead_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootHostfullyClientArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyClientOrderBy>>
  where?: Maybe<HostfullyClientBoolExp>
}

export type QueryRootHostfullyClientAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyClientOrderBy>>
  where?: Maybe<HostfullyClientBoolExp>
}

export type QueryRootHostfullyClientByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

export type QueryRootHostfullyClientRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyClientRevisionOrderBy>>
  where?: Maybe<HostfullyClientRevisionBoolExp>
}

export type QueryRootHostfullyClientRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyClientRevisionOrderBy>>
  where?: Maybe<HostfullyClientRevisionBoolExp>
}

export type QueryRootHostfullyClientRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootHostfullyRealtyArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyRealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyRealtyOrderBy>>
  where?: Maybe<HostfullyRealtyBoolExp>
}

export type QueryRootHostfullyRealtyAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyRealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyRealtyOrderBy>>
  where?: Maybe<HostfullyRealtyBoolExp>
}

export type QueryRootHostfullyRealtyByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

export type QueryRootHostfullyRealtyRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyRealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyRealtyRevisionOrderBy>>
  where?: Maybe<HostfullyRealtyRevisionBoolExp>
}

export type QueryRootHostfullyRealtyRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyRealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyRealtyRevisionOrderBy>>
  where?: Maybe<HostfullyRealtyRevisionBoolExp>
}

export type QueryRootHostfullyRealtyRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootImportRefreshHistoryArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRefreshHistorySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRefreshHistoryOrderBy>>
  where?: Maybe<ImportRefreshHistoryBoolExp>
}

export type QueryRootImportRefreshHistoryAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRefreshHistorySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRefreshHistoryOrderBy>>
  where?: Maybe<ImportRefreshHistoryBoolExp>
}

export type QueryRootImportRefreshHistoryByPkArgs = {
  kooptian_id: Scalars["uuid"]
  vendor: Scalars["String"]
  vendor_key: Scalars["String"]
}

export type QueryRootImportRefreshRequestArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRefreshRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRefreshRequestOrderBy>>
  where?: Maybe<ImportRefreshRequestBoolExp>
}

export type QueryRootImportRefreshRequestAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRefreshRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRefreshRequestOrderBy>>
  where?: Maybe<ImportRefreshRequestBoolExp>
}

export type QueryRootImportRefreshRequestByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootImportRequestArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRequestOrderBy>>
  where?: Maybe<ImportRequestBoolExp>
}

export type QueryRootImportRequestAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRequestOrderBy>>
  where?: Maybe<ImportRequestBoolExp>
}

export type QueryRootImportRequestByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootInvoiceArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

export type QueryRootInvoiceActivityArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

export type QueryRootInvoiceActivityAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

export type QueryRootInvoiceActivityByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootInvoiceActivityRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityRevisionOrderBy>>
  where?: Maybe<InvoiceActivityRevisionBoolExp>
}

export type QueryRootInvoiceActivityRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityRevisionOrderBy>>
  where?: Maybe<InvoiceActivityRevisionBoolExp>
}

export type QueryRootInvoiceActivityRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootInvoiceAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

export type QueryRootInvoiceBookingArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

export type QueryRootInvoiceBookingAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

export type QueryRootInvoiceBookingByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootInvoiceBookingRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingRevisionOrderBy>>
  where?: Maybe<InvoiceBookingRevisionBoolExp>
}

export type QueryRootInvoiceBookingRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingRevisionOrderBy>>
  where?: Maybe<InvoiceBookingRevisionBoolExp>
}

export type QueryRootInvoiceBookingRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootInvoiceByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootInvoiceEmailArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceEmailOrderBy>>
  where?: Maybe<InvoiceEmailBoolExp>
}

export type QueryRootInvoiceEmailAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceEmailOrderBy>>
  where?: Maybe<InvoiceEmailBoolExp>
}

export type QueryRootInvoiceEmailByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootInvoiceRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceRevisionOrderBy>>
  where?: Maybe<InvoiceRevisionBoolExp>
}

export type QueryRootInvoiceRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceRevisionOrderBy>>
  where?: Maybe<InvoiceRevisionBoolExp>
}

export type QueryRootInvoiceRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootInvoiceValuationArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationOrderBy>>
  where?: Maybe<InvoiceValuationBoolExp>
}

export type QueryRootInvoiceValuationAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationOrderBy>>
  where?: Maybe<InvoiceValuationBoolExp>
}

export type QueryRootInvoiceValuationByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootInvoiceValuationRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationRevisionOrderBy>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

export type QueryRootInvoiceValuationRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationRevisionOrderBy>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

export type QueryRootInvoiceValuationRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootKooptianArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianOrderBy>>
  where?: Maybe<KooptianBoolExp>
}

export type QueryRootKooptianAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianOrderBy>>
  where?: Maybe<KooptianBoolExp>
}

export type QueryRootKooptianByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootKooptianEventArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianEventOrderBy>>
  where?: Maybe<KooptianEventBoolExp>
}

export type QueryRootKooptianEventAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianEventOrderBy>>
  where?: Maybe<KooptianEventBoolExp>
}

export type QueryRootKooptianEventByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootKooptianRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianRevisionOrderBy>>
  where?: Maybe<KooptianRevisionBoolExp>
}

export type QueryRootKooptianRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianRevisionOrderBy>>
  where?: Maybe<KooptianRevisionBoolExp>
}

export type QueryRootKooptianRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootRealtyArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

export type QueryRootRealtyAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

export type QueryRootRealtyByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootRealtyRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyRevisionOrderBy>>
  where?: Maybe<RealtyRevisionBoolExp>
}

export type QueryRootRealtyRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyRevisionOrderBy>>
  where?: Maybe<RealtyRevisionBoolExp>
}

export type QueryRootRealtyRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type QueryRootReqRepHistoryArgs = {
  distinct_on?: Maybe<ReadonlyArray<ReqRepHistorySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ReqRepHistoryOrderBy>>
  where?: Maybe<ReqRepHistoryBoolExp>
}

export type QueryRootReqRepHistoryAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ReqRepHistorySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ReqRepHistoryOrderBy>>
  where?: Maybe<ReqRepHistoryBoolExp>
}

export type QueryRootReqRepHistoryByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootSystemEventArgs = {
  distinct_on?: Maybe<ReadonlyArray<SystemEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<SystemEventOrderBy>>
  where?: Maybe<SystemEventBoolExp>
}

export type QueryRootSystemEventAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<SystemEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<SystemEventOrderBy>>
  where?: Maybe<SystemEventBoolExp>
}

export type QueryRootSystemEventByPkArgs = {
  id: Scalars["uuid"]
}

export type QueryRootTimeZoneArgs = {
  distinct_on?: Maybe<ReadonlyArray<TimeZoneSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<TimeZoneOrderBy>>
  where?: Maybe<TimeZoneBoolExp>
}

export type QueryRootTimeZoneAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<TimeZoneSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<TimeZoneOrderBy>>
  where?: Maybe<TimeZoneBoolExp>
}

export type QueryRootTimeZoneByPkArgs = {
  latitude: Scalars["numeric"]
  longitude: Scalars["numeric"]
}

export type QueryRootVendorImportStateArgs = {
  distinct_on?: Maybe<ReadonlyArray<VendorImportStateSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<VendorImportStateOrderBy>>
  where?: Maybe<VendorImportStateBoolExp>
}

export type QueryRootVendorImportStateAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<VendorImportStateSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<VendorImportStateOrderBy>>
  where?: Maybe<VendorImportStateBoolExp>
}

export type QueryRootVendorImportStateBlobRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionOrderBy>>
  where?: Maybe<VendorImportStateBlobRevisionBoolExp>
}

export type QueryRootVendorImportStateBlobRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionOrderBy>>
  where?: Maybe<VendorImportStateBlobRevisionBoolExp>
}

export type QueryRootVendorImportStateByPkArgs = {
  vendor: Scalars["String"]
  vendor_key: Scalars["String"]
}

/** realties managed by a Kooptian. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type Realty = {
  readonly __typename?: "realty"
  /** An array relationship */
  readonly activities: ReadonlyArray<Activity>
  /** An aggregate relationship */
  readonly activities_aggregate: ActivityAggregate
  readonly address: Scalars["jsonb"]
  readonly archived: Scalars["Boolean"]
  /** An array relationship */
  readonly bookings: ReadonlyArray<Booking>
  /** An aggregate relationship */
  readonly bookings_aggregate: BookingAggregate
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  /** An object relationship */
  readonly client_version?: Maybe<ClientRevision>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly disabled_by_vendor: Scalars["Boolean"]
  readonly hostfully_id: Scalars["uuid"]
  readonly hostfully_revision: Scalars["Int"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly kooptian: Kooptian
  readonly kooptian_id: Scalars["uuid"]
  readonly name: Scalars["String"]
  /** An array relationship */
  readonly realty_revisions: ReadonlyArray<RealtyRevision>
  /** An aggregate relationship */
  readonly realty_revisions_aggregate: RealtyRevisionAggregate
  readonly time_zone_id: Scalars["String"]
}

/** realties managed by a Kooptian. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type RealtyActivitiesArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

/** realties managed by a Kooptian. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type RealtyActivitiesAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

/** realties managed by a Kooptian. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type RealtyAddressArgs = {
  path?: Maybe<Scalars["String"]>
}

/** realties managed by a Kooptian. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type RealtyBookingsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

/** realties managed by a Kooptian. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type RealtyBookingsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

/** realties managed by a Kooptian. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type RealtyRealtyRevisionsArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyRevisionOrderBy>>
  where?: Maybe<RealtyRevisionBoolExp>
}

/** realties managed by a Kooptian. As a best practice, do *not* add any columns that are intended for Kooptian modification. Instead, create a separate table for customizations. This data should come from Jooptick. This practice is best for both bookings and realties. If you *do* add a Kooptian-modifiable column, then be very careful to review upsert triggers and make sure they take into account when something is coming from JT and when from the Kooptian. */
export type RealtyRealtyRevisionsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyRevisionOrderBy>>
  where?: Maybe<RealtyRevisionBoolExp>
}

/** aggregated selection of "realty" */
export type RealtyAggregate = {
  readonly __typename?: "realty_aggregate"
  readonly aggregate?: Maybe<RealtyAggregateFields>
  readonly nodes: ReadonlyArray<Realty>
}

/** aggregate fields of "realty" */
export type RealtyAggregateFields = {
  readonly __typename?: "realty_aggregate_fields"
  readonly avg?: Maybe<RealtyAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<RealtyMaxFields>
  readonly min?: Maybe<RealtyMinFields>
  readonly stddev?: Maybe<RealtyStddevFields>
  readonly stddev_pop?: Maybe<RealtyStddevPopFields>
  readonly stddev_samp?: Maybe<RealtyStddevSampFields>
  readonly sum?: Maybe<RealtySumFields>
  readonly var_pop?: Maybe<RealtyVarPopFields>
  readonly var_samp?: Maybe<RealtyVarSampFields>
  readonly variance?: Maybe<RealtyVarianceFields>
}

/** aggregate fields of "realty" */
export type RealtyAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<RealtySelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "realty" */
export type RealtyAggregateOrderBy = {
  readonly avg?: Maybe<RealtyAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<RealtyMaxOrderBy>
  readonly min?: Maybe<RealtyMinOrderBy>
  readonly stddev?: Maybe<RealtyStddevOrderBy>
  readonly stddev_pop?: Maybe<RealtyStddevPopOrderBy>
  readonly stddev_samp?: Maybe<RealtyStddevSampOrderBy>
  readonly sum?: Maybe<RealtySumOrderBy>
  readonly var_pop?: Maybe<RealtyVarPopOrderBy>
  readonly var_samp?: Maybe<RealtyVarSampOrderBy>
  readonly variance?: Maybe<RealtyVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type RealtyAppendInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "realty" */
export type RealtyArrRelInsertInput = {
  readonly data: ReadonlyArray<RealtyInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<RealtyOnConflict>
}

/** aggregate avg on columns */
export type RealtyAvgFields = {
  readonly __typename?: "realty_avg_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "realty" */
export type RealtyAvgOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "realty". All fields are combined with a logical 'AND'. */
export type RealtyBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<RealtyBoolExp>>
  readonly _not?: Maybe<RealtyBoolExp>
  readonly _or?: Maybe<ReadonlyArray<RealtyBoolExp>>
  readonly activities?: Maybe<ActivityBoolExp>
  readonly address?: Maybe<JsonbComparisonExp>
  readonly archived?: Maybe<BooleanComparisonExp>
  readonly bookings?: Maybe<BookingBoolExp>
  readonly cleaningFeeCents?: Maybe<IntComparisonExp>
  readonly client_id?: Maybe<UuidComparisonExp>
  readonly client_revision?: Maybe<IntComparisonExp>
  readonly client_version?: Maybe<ClientRevisionBoolExp>
  readonly customCleaningFeeCents?: Maybe<IntComparisonExp>
  readonly custom_client_id?: Maybe<UuidComparisonExp>
  readonly disabled_by_vendor?: Maybe<BooleanComparisonExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly hostfully_revision?: Maybe<IntComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly name?: Maybe<StringComparisonExp>
  readonly realty_revisions?: Maybe<RealtyRevisionBoolExp>
  readonly time_zone_id?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "realty" */
export enum RealtyConstraint {
  /** unique or primary key constraint on columns "id" */
  RealtyPkey = "realty_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type RealtyDeleteAtPathInput = {
  readonly address?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type RealtyDeleteElemInput = {
  readonly address?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type RealtyDeleteKeyInput = {
  readonly address?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "realty" */
export type RealtyIncInput = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "realty" */
export type RealtyInsertInput = {
  readonly activities?: Maybe<ActivityArrRelInsertInput>
  readonly address?: Maybe<Scalars["jsonb"]>
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly bookings?: Maybe<BookingArrRelInsertInput>
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly client_version?: Maybe<ClientRevisionObjRelInsertInput>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly disabled_by_vendor?: Maybe<Scalars["Boolean"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty_revisions?: Maybe<RealtyRevisionArrRelInsertInput>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type RealtyMaxFields = {
  readonly __typename?: "realty_max_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "realty" */
export type RealtyMaxOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly custom_client_id?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly time_zone_id?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type RealtyMinFields = {
  readonly __typename?: "realty_min_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "realty" */
export type RealtyMinOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly custom_client_id?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly time_zone_id?: Maybe<OrderBy>
}

/** response of any mutation on the table "realty" */
export type RealtyMutationResponse = {
  readonly __typename?: "realty_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<Realty>
}

/** input type for inserting object relation for remote table "realty" */
export type RealtyObjRelInsertInput = {
  readonly data: RealtyInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<RealtyOnConflict>
}

/** on_conflict condition type for table "realty" */
export type RealtyOnConflict = {
  readonly constraint: RealtyConstraint
  readonly update_columns?: ReadonlyArray<RealtyUpdateColumn>
  readonly where?: Maybe<RealtyBoolExp>
}

/** Ordering options when selecting data from "realty". */
export type RealtyOrderBy = {
  readonly activities_aggregate?: Maybe<ActivityAggregateOrderBy>
  readonly address?: Maybe<OrderBy>
  readonly archived?: Maybe<OrderBy>
  readonly bookings_aggregate?: Maybe<BookingAggregateOrderBy>
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly client_version?: Maybe<ClientRevisionOrderBy>
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly custom_client_id?: Maybe<OrderBy>
  readonly disabled_by_vendor?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly realty_revisions_aggregate?: Maybe<RealtyRevisionAggregateOrderBy>
  readonly time_zone_id?: Maybe<OrderBy>
}

/** primary key columns input for table: realty */
export type RealtyPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type RealtyPrependInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
}

/** columns and relationships of "realty_revision" */
export type RealtyRevision = {
  readonly __typename?: "realty_revision"
  readonly address: Scalars["jsonb"]
  readonly archived: Scalars["Boolean"]
  /** An array relationship */
  readonly bookings: ReadonlyArray<Booking>
  /** An aggregate relationship */
  readonly bookings_aggregate: BookingAggregate
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  /** An object relationship */
  readonly client?: Maybe<ClientRevision>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly disabled_by_vendor: Scalars["Boolean"]
  readonly hostfully_id: Scalars["uuid"]
  readonly hostfully_revision: Scalars["Int"]
  readonly id: Scalars["uuid"]
  /** An object relationship */
  readonly kooptian?: Maybe<Kooptian>
  readonly kooptian_id: Scalars["uuid"]
  readonly name: Scalars["String"]
  /** An object relationship */
  readonly realty: Realty
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
  readonly time_zone_id: Scalars["String"]
}

/** columns and relationships of "realty_revision" */
export type RealtyRevisionAddressArgs = {
  path?: Maybe<Scalars["String"]>
}

/** columns and relationships of "realty_revision" */
export type RealtyRevisionBookingsArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

/** columns and relationships of "realty_revision" */
export type RealtyRevisionBookingsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

/** aggregated selection of "realty_revision" */
export type RealtyRevisionAggregate = {
  readonly __typename?: "realty_revision_aggregate"
  readonly aggregate?: Maybe<RealtyRevisionAggregateFields>
  readonly nodes: ReadonlyArray<RealtyRevision>
}

/** aggregate fields of "realty_revision" */
export type RealtyRevisionAggregateFields = {
  readonly __typename?: "realty_revision_aggregate_fields"
  readonly avg?: Maybe<RealtyRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<RealtyRevisionMaxFields>
  readonly min?: Maybe<RealtyRevisionMinFields>
  readonly stddev?: Maybe<RealtyRevisionStddevFields>
  readonly stddev_pop?: Maybe<RealtyRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<RealtyRevisionStddevSampFields>
  readonly sum?: Maybe<RealtyRevisionSumFields>
  readonly var_pop?: Maybe<RealtyRevisionVarPopFields>
  readonly var_samp?: Maybe<RealtyRevisionVarSampFields>
  readonly variance?: Maybe<RealtyRevisionVarianceFields>
}

/** aggregate fields of "realty_revision" */
export type RealtyRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** order by aggregate values of table "realty_revision" */
export type RealtyRevisionAggregateOrderBy = {
  readonly avg?: Maybe<RealtyRevisionAvgOrderBy>
  readonly count?: Maybe<OrderBy>
  readonly max?: Maybe<RealtyRevisionMaxOrderBy>
  readonly min?: Maybe<RealtyRevisionMinOrderBy>
  readonly stddev?: Maybe<RealtyRevisionStddevOrderBy>
  readonly stddev_pop?: Maybe<RealtyRevisionStddevPopOrderBy>
  readonly stddev_samp?: Maybe<RealtyRevisionStddevSampOrderBy>
  readonly sum?: Maybe<RealtyRevisionSumOrderBy>
  readonly var_pop?: Maybe<RealtyRevisionVarPopOrderBy>
  readonly var_samp?: Maybe<RealtyRevisionVarSampOrderBy>
  readonly variance?: Maybe<RealtyRevisionVarianceOrderBy>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type RealtyRevisionAppendInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
}

/** input type for inserting array relation for remote table "realty_revision" */
export type RealtyRevisionArrRelInsertInput = {
  readonly data: ReadonlyArray<RealtyRevisionInsertInput>
  /** upsert condition */
  readonly on_conflict?: Maybe<RealtyRevisionOnConflict>
}

/** aggregate avg on columns */
export type RealtyRevisionAvgFields = {
  readonly __typename?: "realty_revision_avg_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by avg() on columns of table "realty_revision" */
export type RealtyRevisionAvgOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Boolean expression to filter rows from the table "realty_revision". All fields are combined with a logical 'AND'. */
export type RealtyRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<RealtyRevisionBoolExp>>
  readonly _not?: Maybe<RealtyRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<RealtyRevisionBoolExp>>
  readonly address?: Maybe<JsonbComparisonExp>
  readonly archived?: Maybe<BooleanComparisonExp>
  readonly bookings?: Maybe<BookingBoolExp>
  readonly cleaningFeeCents?: Maybe<IntComparisonExp>
  readonly client?: Maybe<ClientRevisionBoolExp>
  readonly client_id?: Maybe<UuidComparisonExp>
  readonly client_revision?: Maybe<IntComparisonExp>
  readonly custom_cleaning_fee_cents?: Maybe<IntComparisonExp>
  readonly custom_client_id?: Maybe<UuidComparisonExp>
  readonly disabled_by_vendor?: Maybe<BooleanComparisonExp>
  readonly hostfully_id?: Maybe<UuidComparisonExp>
  readonly hostfully_revision?: Maybe<IntComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly kooptian?: Maybe<KooptianBoolExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
  readonly name?: Maybe<StringComparisonExp>
  readonly realty?: Maybe<RealtyBoolExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
  readonly time_zone_id?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "realty_revision" */
export enum RealtyRevisionConstraint {
  /** unique or primary key constraint on columns "revision", "id" */
  RealtyRevisionPkey = "realty_revision_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type RealtyRevisionDeleteAtPathInput = {
  readonly address?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type RealtyRevisionDeleteElemInput = {
  readonly address?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type RealtyRevisionDeleteKeyInput = {
  readonly address?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "realty_revision" */
export type RealtyRevisionIncInput = {
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Int"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "realty_revision" */
export type RealtyRevisionInsertInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly bookings?: Maybe<BookingArrRelInsertInput>
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client?: Maybe<ClientRevisionObjRelInsertInput>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly disabled_by_vendor?: Maybe<Scalars["Boolean"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian?: Maybe<KooptianObjRelInsertInput>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly realty?: Maybe<RealtyObjRelInsertInput>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type RealtyRevisionMaxFields = {
  readonly __typename?: "realty_revision_max_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** order by max() on columns of table "realty_revision" */
export type RealtyRevisionMaxOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly custom_client_id?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly time_zone_id?: Maybe<OrderBy>
}

/** aggregate min on columns */
export type RealtyRevisionMinFields = {
  readonly __typename?: "realty_revision_min_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** order by min() on columns of table "realty_revision" */
export type RealtyRevisionMinOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly custom_client_id?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly time_zone_id?: Maybe<OrderBy>
}

/** response of any mutation on the table "realty_revision" */
export type RealtyRevisionMutationResponse = {
  readonly __typename?: "realty_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<RealtyRevision>
}

/** input type for inserting object relation for remote table "realty_revision" */
export type RealtyRevisionObjRelInsertInput = {
  readonly data: RealtyRevisionInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<RealtyRevisionOnConflict>
}

/** on_conflict condition type for table "realty_revision" */
export type RealtyRevisionOnConflict = {
  readonly constraint: RealtyRevisionConstraint
  readonly update_columns?: ReadonlyArray<RealtyRevisionUpdateColumn>
  readonly where?: Maybe<RealtyRevisionBoolExp>
}

/** Ordering options when selecting data from "realty_revision". */
export type RealtyRevisionOrderBy = {
  readonly address?: Maybe<OrderBy>
  readonly archived?: Maybe<OrderBy>
  readonly bookings_aggregate?: Maybe<BookingAggregateOrderBy>
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client?: Maybe<ClientRevisionOrderBy>
  readonly client_id?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly custom_client_id?: Maybe<OrderBy>
  readonly disabled_by_vendor?: Maybe<OrderBy>
  readonly hostfully_id?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly kooptian?: Maybe<KooptianOrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
  readonly name?: Maybe<OrderBy>
  readonly realty?: Maybe<RealtyOrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly time_zone_id?: Maybe<OrderBy>
}

/** primary key columns input for table: realty_revision */
export type RealtyRevisionPkColumnsInput = {
  readonly id: Scalars["uuid"]
  readonly revision: Scalars["Int"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type RealtyRevisionPrependInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "realty_revision" */
export enum RealtyRevisionSelectColumn {
  /** column name */
  Address = "address",
  /** column name */
  Archived = "archived",
  /** column name */
  CleaningFeeCents = "cleaningFeeCents",
  /** column name */
  ClientId = "client_id",
  /** column name */
  ClientRevision = "client_revision",
  /** column name */
  CustomCleaningFeeCents = "custom_cleaning_fee_cents",
  /** column name */
  CustomClientId = "custom_client_id",
  /** column name */
  DisabledByVendor = "disabled_by_vendor",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  HostfullyRevision = "hostfully_revision",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Name = "name",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  TimeZoneId = "time_zone_id",
}

/** input type for updating data in table "realty_revision" */
export type RealtyRevisionSetInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly disabled_by_vendor?: Maybe<Scalars["Boolean"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type RealtyRevisionStddevFields = {
  readonly __typename?: "realty_revision_stddev_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "realty_revision" */
export type RealtyRevisionStddevOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type RealtyRevisionStddevPopFields = {
  readonly __typename?: "realty_revision_stddev_pop_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "realty_revision" */
export type RealtyRevisionStddevPopOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type RealtyRevisionStddevSampFields = {
  readonly __typename?: "realty_revision_stddev_samp_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "realty_revision" */
export type RealtyRevisionStddevSampOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "realty_revision" */
export type RealtyRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: RealtyRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type RealtyRevisionStreamCursorValueInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
  readonly archived?: Maybe<Scalars["Boolean"]>
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly disabled_by_vendor?: Maybe<Scalars["Boolean"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type RealtyRevisionSumFields = {
  readonly __typename?: "realty_revision_sum_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Int"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "realty_revision" */
export type RealtyRevisionSumOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** update columns of table "realty_revision" */
export enum RealtyRevisionUpdateColumn {
  /** column name */
  Address = "address",
  /** column name */
  Archived = "archived",
  /** column name */
  CleaningFeeCents = "cleaningFeeCents",
  /** column name */
  ClientId = "client_id",
  /** column name */
  ClientRevision = "client_revision",
  /** column name */
  CustomCleaningFeeCents = "custom_cleaning_fee_cents",
  /** column name */
  CustomClientId = "custom_client_id",
  /** column name */
  DisabledByVendor = "disabled_by_vendor",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  HostfullyRevision = "hostfully_revision",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Name = "name",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  TimeZoneId = "time_zone_id",
}

export type RealtyRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<RealtyRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<RealtyRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<RealtyRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<RealtyRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<RealtyRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<RealtyRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<RealtyRevisionSetInput>
  readonly where: RealtyRevisionBoolExp
}

/** aggregate var_pop on columns */
export type RealtyRevisionVarPopFields = {
  readonly __typename?: "realty_revision_var_pop_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "realty_revision" */
export type RealtyRevisionVarPopOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type RealtyRevisionVarSampFields = {
  readonly __typename?: "realty_revision_var_samp_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "realty_revision" */
export type RealtyRevisionVarSampOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type RealtyRevisionVarianceFields = {
  readonly __typename?: "realty_revision_variance_fields"
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  readonly custom_cleaning_fee_cents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
  readonly revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "realty_revision" */
export type RealtyRevisionVarianceOrderBy = {
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  readonly custom_cleaning_fee_cents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
}

/** select columns of table "realty" */
export enum RealtySelectColumn {
  /** column name */
  Address = "address",
  /** column name */
  Archived = "archived",
  /** column name */
  CleaningFeeCents = "cleaningFeeCents",
  /** column name */
  ClientId = "client_id",
  /** column name */
  ClientRevision = "client_revision",
  /** column name */
  CustomCleaningFeeCents = "customCleaningFeeCents",
  /** column name */
  CustomClientId = "custom_client_id",
  /** column name */
  DisabledByVendor = "disabled_by_vendor",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  HostfullyRevision = "hostfully_revision",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Name = "name",
  /** column name */
  TimeZoneId = "time_zone_id",
}

/** input type for updating data in table "realty" */
export type RealtySetInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
  readonly archived?: Maybe<Scalars["Boolean"]>
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly disabled_by_vendor?: Maybe<Scalars["Boolean"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type RealtyStddevFields = {
  readonly __typename?: "realty_stddev_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev() on columns of table "realty" */
export type RealtyStddevOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
}

/** aggregate stddev_pop on columns */
export type RealtyStddevPopFields = {
  readonly __typename?: "realty_stddev_pop_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_pop() on columns of table "realty" */
export type RealtyStddevPopOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
}

/** aggregate stddev_samp on columns */
export type RealtyStddevSampFields = {
  readonly __typename?: "realty_stddev_samp_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
}

/** order by stddev_samp() on columns of table "realty" */
export type RealtyStddevSampOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
}

/** Streaming cursor of the table "realty" */
export type RealtyStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: RealtyStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type RealtyStreamCursorValueInput = {
  readonly address?: Maybe<Scalars["jsonb"]>
  readonly archived?: Maybe<Scalars["Boolean"]>
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_id?: Maybe<Scalars["uuid"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly custom_client_id?: Maybe<Scalars["uuid"]>
  readonly disabled_by_vendor?: Maybe<Scalars["Boolean"]>
  readonly hostfully_id?: Maybe<Scalars["uuid"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
  readonly name?: Maybe<Scalars["String"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type RealtySumFields = {
  readonly __typename?: "realty_sum_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly client_revision?: Maybe<Scalars["Int"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Int"]>
  readonly hostfully_revision?: Maybe<Scalars["Int"]>
}

/** order by sum() on columns of table "realty" */
export type RealtySumOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
}

/** update columns of table "realty" */
export enum RealtyUpdateColumn {
  /** column name */
  Address = "address",
  /** column name */
  Archived = "archived",
  /** column name */
  CleaningFeeCents = "cleaningFeeCents",
  /** column name */
  ClientId = "client_id",
  /** column name */
  ClientRevision = "client_revision",
  /** column name */
  CustomCleaningFeeCents = "customCleaningFeeCents",
  /** column name */
  CustomClientId = "custom_client_id",
  /** column name */
  DisabledByVendor = "disabled_by_vendor",
  /** column name */
  HostfullyId = "hostfully_id",
  /** column name */
  HostfullyRevision = "hostfully_revision",
  /** column name */
  Id = "id",
  /** column name */
  KooptianId = "kooptian_id",
  /** column name */
  Name = "name",
  /** column name */
  TimeZoneId = "time_zone_id",
}

export type RealtyUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<RealtyAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<RealtyDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<RealtyDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<RealtyDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<RealtyIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<RealtyPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<RealtySetInput>
  readonly where: RealtyBoolExp
}

/** aggregate var_pop on columns */
export type RealtyVarPopFields = {
  readonly __typename?: "realty_var_pop_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
}

/** order by var_pop() on columns of table "realty" */
export type RealtyVarPopOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
}

/** aggregate var_samp on columns */
export type RealtyVarSampFields = {
  readonly __typename?: "realty_var_samp_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
}

/** order by var_samp() on columns of table "realty" */
export type RealtyVarSampOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
}

/** aggregate variance on columns */
export type RealtyVarianceFields = {
  readonly __typename?: "realty_variance_fields"
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly client_revision?: Maybe<Scalars["Float"]>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<Scalars["Float"]>
  readonly hostfully_revision?: Maybe<Scalars["Float"]>
}

/** order by variance() on columns of table "realty" */
export type RealtyVarianceOrderBy = {
  /** cleaning fee as imported from the vendor */
  readonly cleaningFeeCents?: Maybe<OrderBy>
  readonly client_revision?: Maybe<OrderBy>
  /** legacy. should not be used. should remove. */
  readonly customCleaningFeeCents?: Maybe<OrderBy>
  readonly hostfully_revision?: Maybe<OrderBy>
}

/** For rate limiting RWH (RPC watering hole) requests. */
export type ReqRepHistory = {
  readonly __typename?: "req_rep_history"
  readonly cumulative_acks: Scalars["_int8"]
  readonly id: Scalars["uuid"]
  /** This column exists because there will be others later. */
  readonly is_invoice_email: Scalars["Boolean"]
  readonly kooptian_id: Scalars["uuid"]
}

/** aggregated selection of "req_rep_history" */
export type ReqRepHistoryAggregate = {
  readonly __typename?: "req_rep_history_aggregate"
  readonly aggregate?: Maybe<ReqRepHistoryAggregateFields>
  readonly nodes: ReadonlyArray<ReqRepHistory>
}

/** aggregate fields of "req_rep_history" */
export type ReqRepHistoryAggregateFields = {
  readonly __typename?: "req_rep_history_aggregate_fields"
  readonly count: Scalars["Int"]
  readonly max?: Maybe<ReqRepHistoryMaxFields>
  readonly min?: Maybe<ReqRepHistoryMinFields>
}

/** aggregate fields of "req_rep_history" */
export type ReqRepHistoryAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<ReqRepHistorySelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** Boolean expression to filter rows from the table "req_rep_history". All fields are combined with a logical 'AND'. */
export type ReqRepHistoryBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<ReqRepHistoryBoolExp>>
  readonly _not?: Maybe<ReqRepHistoryBoolExp>
  readonly _or?: Maybe<ReadonlyArray<ReqRepHistoryBoolExp>>
  readonly cumulative_acks?: Maybe<Int8ComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly is_invoice_email?: Maybe<BooleanComparisonExp>
  readonly kooptian_id?: Maybe<UuidComparisonExp>
}

/** unique or primary key constraints on table "req_rep_history" */
export enum ReqRepHistoryConstraint {
  /** unique or primary key constraint on columns "is_invoice_email", "kooptian_id" */
  ReqRepHistoryOnlyOneInvoiceEmailHistoryPerKooptian = "req_rep_history__only_one_invoice_email_history_per_kooptian",
  /** unique or primary key constraint on columns "id" */
  RequestHistoryPkey = "request_history_pkey",
}

/** input type for inserting data into table "req_rep_history" */
export type ReqRepHistoryInsertInput = {
  readonly cumulative_acks?: Maybe<Scalars["_int8"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** This column exists because there will be others later. */
  readonly is_invoice_email?: Maybe<Scalars["Boolean"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
}

/** aggregate max on columns */
export type ReqRepHistoryMaxFields = {
  readonly __typename?: "req_rep_history_max_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
}

/** aggregate min on columns */
export type ReqRepHistoryMinFields = {
  readonly __typename?: "req_rep_history_min_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
}

/** response of any mutation on the table "req_rep_history" */
export type ReqRepHistoryMutationResponse = {
  readonly __typename?: "req_rep_history_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<ReqRepHistory>
}

/** on_conflict condition type for table "req_rep_history" */
export type ReqRepHistoryOnConflict = {
  readonly constraint: ReqRepHistoryConstraint
  readonly update_columns?: ReadonlyArray<ReqRepHistoryUpdateColumn>
  readonly where?: Maybe<ReqRepHistoryBoolExp>
}

/** Ordering options when selecting data from "req_rep_history". */
export type ReqRepHistoryOrderBy = {
  readonly cumulative_acks?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly is_invoice_email?: Maybe<OrderBy>
  readonly kooptian_id?: Maybe<OrderBy>
}

/** primary key columns input for table: req_rep_history */
export type ReqRepHistoryPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** select columns of table "req_rep_history" */
export enum ReqRepHistorySelectColumn {
  /** column name */
  CumulativeAcks = "cumulative_acks",
  /** column name */
  Id = "id",
  /** column name */
  IsInvoiceEmail = "is_invoice_email",
  /** column name */
  KooptianId = "kooptian_id",
}

/** input type for updating data in table "req_rep_history" */
export type ReqRepHistorySetInput = {
  readonly cumulative_acks?: Maybe<Scalars["_int8"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** This column exists because there will be others later. */
  readonly is_invoice_email?: Maybe<Scalars["Boolean"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
}

/** Streaming cursor of the table "req_rep_history" */
export type ReqRepHistoryStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: ReqRepHistoryStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type ReqRepHistoryStreamCursorValueInput = {
  readonly cumulative_acks?: Maybe<Scalars["_int8"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** This column exists because there will be others later. */
  readonly is_invoice_email?: Maybe<Scalars["Boolean"]>
  readonly kooptian_id?: Maybe<Scalars["uuid"]>
}

/** update columns of table "req_rep_history" */
export enum ReqRepHistoryUpdateColumn {
  /** column name */
  CumulativeAcks = "cumulative_acks",
  /** column name */
  Id = "id",
  /** column name */
  IsInvoiceEmail = "is_invoice_email",
  /** column name */
  KooptianId = "kooptian_id",
}

export type ReqRepHistoryUpdates = {
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<ReqRepHistorySetInput>
  readonly where: ReqRepHistoryBoolExp
}

export type SubscriptionRoot = {
  readonly __typename?: "subscription_root"
  /** fetch data from the table: "activity" */
  readonly activity: ReadonlyArray<Activity>
  /** fetch aggregated fields from the table: "activity" */
  readonly activity_aggregate: ActivityAggregate
  /** fetch data from the table: "activity" using primary key columns */
  readonly activity_by_pk?: Maybe<Activity>
  /** fetch data from the table: "activity_revision" */
  readonly activity_revision: ReadonlyArray<ActivityRevision>
  /** fetch aggregated fields from the table: "activity_revision" */
  readonly activity_revision_aggregate: ActivityRevisionAggregate
  /** fetch data from the table: "activity_revision" using primary key columns */
  readonly activity_revision_by_pk?: Maybe<ActivityRevision>
  /** fetch data from the table in a streaming manner : "activity_revision" */
  readonly activity_revision_stream: ReadonlyArray<ActivityRevision>
  /** fetch data from the table in a streaming manner : "activity" */
  readonly activity_stream: ReadonlyArray<Activity>
  /** fetch data from the table: "booking" */
  readonly booking: ReadonlyArray<Booking>
  /** fetch aggregated fields from the table: "booking" */
  readonly booking_aggregate: BookingAggregate
  /** fetch data from the table: "booking" using primary key columns */
  readonly booking_by_pk?: Maybe<Booking>
  /** fetch data from the table: "booking_revision" */
  readonly booking_revision: ReadonlyArray<BookingRevision>
  /** fetch aggregated fields from the table: "booking_revision" */
  readonly booking_revision_aggregate: BookingRevisionAggregate
  /** fetch data from the table: "booking_revision" using primary key columns */
  readonly booking_revision_by_pk?: Maybe<BookingRevision>
  /** fetch data from the table in a streaming manner : "booking_revision" */
  readonly booking_revision_stream: ReadonlyArray<BookingRevision>
  /** fetch data from the table in a streaming manner : "booking" */
  readonly booking_stream: ReadonlyArray<Booking>
  /** fetch data from the table: "booking_valuation" */
  readonly booking_valuation: ReadonlyArray<BookingValuation>
  /** fetch aggregated fields from the table: "booking_valuation" */
  readonly booking_valuation_aggregate: BookingValuationAggregate
  /** fetch data from the table: "booking_valuation" using primary key columns */
  readonly booking_valuation_by_pk?: Maybe<BookingValuation>
  /** fetch data from the table: "booking_valuation_revision" */
  readonly booking_valuation_revision: ReadonlyArray<BookingValuationRevision>
  /** fetch aggregated fields from the table: "booking_valuation_revision" */
  readonly booking_valuation_revision_aggregate: BookingValuationRevisionAggregate
  /** fetch data from the table: "booking_valuation_revision" using primary key columns */
  readonly booking_valuation_revision_by_pk?: Maybe<BookingValuationRevision>
  /** fetch data from the table in a streaming manner : "booking_valuation_revision" */
  readonly booking_valuation_revision_stream: ReadonlyArray<BookingValuationRevision>
  /** fetch data from the table in a streaming manner : "booking_valuation" */
  readonly booking_valuation_stream: ReadonlyArray<BookingValuation>
  /** fetch data from the table: "client" */
  readonly client: ReadonlyArray<Client>
  /** fetch aggregated fields from the table: "client" */
  readonly client_aggregate: ClientAggregate
  /** fetch data from the table: "client" using primary key columns */
  readonly client_by_pk?: Maybe<Client>
  /** fetch data from the table: "client_revision" */
  readonly client_revision: ReadonlyArray<ClientRevision>
  /** fetch aggregated fields from the table: "client_revision" */
  readonly client_revision_aggregate: ClientRevisionAggregate
  /** fetch data from the table: "client_revision" using primary key columns */
  readonly client_revision_by_pk?: Maybe<ClientRevision>
  /** fetch data from the table in a streaming manner : "client_revision" */
  readonly client_revision_stream: ReadonlyArray<ClientRevision>
  /** fetch data from the table in a streaming manner : "client" */
  readonly client_stream: ReadonlyArray<Client>
  /** fetch data from the table: "hostfully_booking_lead" */
  readonly hostfully_booking_lead: ReadonlyArray<HostfullyBookingLead>
  /** fetch aggregated fields from the table: "hostfully_booking_lead" */
  readonly hostfully_booking_lead_aggregate: HostfullyBookingLeadAggregate
  /** fetch data from the table: "hostfully_booking_lead" using primary key columns */
  readonly hostfully_booking_lead_by_pk?: Maybe<HostfullyBookingLead>
  /** fetch data from the table: "hostfully_booking_lead_revision" */
  readonly hostfully_booking_lead_revision: ReadonlyArray<HostfullyBookingLeadRevision>
  /** fetch aggregated fields from the table: "hostfully_booking_lead_revision" */
  readonly hostfully_booking_lead_revision_aggregate: HostfullyBookingLeadRevisionAggregate
  /** fetch data from the table: "hostfully_booking_lead_revision" using primary key columns */
  readonly hostfully_booking_lead_revision_by_pk?: Maybe<HostfullyBookingLeadRevision>
  /** fetch data from the table in a streaming manner : "hostfully_booking_lead_revision" */
  readonly hostfully_booking_lead_revision_stream: ReadonlyArray<HostfullyBookingLeadRevision>
  /** fetch data from the table in a streaming manner : "hostfully_booking_lead" */
  readonly hostfully_booking_lead_stream: ReadonlyArray<HostfullyBookingLead>
  /** fetch data from the table: "hostfully_booking_order" */
  readonly hostfully_booking_order: ReadonlyArray<HostfullyBookingOrder>
  /** fetch aggregated fields from the table: "hostfully_booking_order" */
  readonly hostfully_booking_order_aggregate: HostfullyBookingOrderAggregate
  /** fetch data from the table: "hostfully_booking_order" using primary key columns */
  readonly hostfully_booking_order_by_pk?: Maybe<HostfullyBookingOrder>
  /** fetch data from the table: "hostfully_booking_order_revision" */
  readonly hostfully_booking_order_revision: ReadonlyArray<HostfullyBookingOrderRevision>
  /** fetch aggregated fields from the table: "hostfully_booking_order_revision" */
  readonly hostfully_booking_order_revision_aggregate: HostfullyBookingOrderRevisionAggregate
  /** fetch data from the table: "hostfully_booking_order_revision" using primary key columns */
  readonly hostfully_booking_order_revision_by_pk?: Maybe<HostfullyBookingOrderRevision>
  /** fetch data from the table in a streaming manner : "hostfully_booking_order_revision" */
  readonly hostfully_booking_order_revision_stream: ReadonlyArray<HostfullyBookingOrderRevision>
  /** fetch data from the table in a streaming manner : "hostfully_booking_order" */
  readonly hostfully_booking_order_stream: ReadonlyArray<HostfullyBookingOrder>
  /** fetch data from the table: "hostfully_client" */
  readonly hostfully_client: ReadonlyArray<HostfullyClient>
  /** fetch aggregated fields from the table: "hostfully_client" */
  readonly hostfully_client_aggregate: HostfullyClientAggregate
  /** fetch data from the table: "hostfully_client" using primary key columns */
  readonly hostfully_client_by_pk?: Maybe<HostfullyClient>
  /** fetch data from the table: "hostfully_client_revision" */
  readonly hostfully_client_revision: ReadonlyArray<HostfullyClientRevision>
  /** fetch aggregated fields from the table: "hostfully_client_revision" */
  readonly hostfully_client_revision_aggregate: HostfullyClientRevisionAggregate
  /** fetch data from the table: "hostfully_client_revision" using primary key columns */
  readonly hostfully_client_revision_by_pk?: Maybe<HostfullyClientRevision>
  /** fetch data from the table in a streaming manner : "hostfully_client_revision" */
  readonly hostfully_client_revision_stream: ReadonlyArray<HostfullyClientRevision>
  /** fetch data from the table in a streaming manner : "hostfully_client" */
  readonly hostfully_client_stream: ReadonlyArray<HostfullyClient>
  /** fetch data from the table: "hostfully_realty" */
  readonly hostfully_realty: ReadonlyArray<HostfullyRealty>
  /** fetch aggregated fields from the table: "hostfully_realty" */
  readonly hostfully_realty_aggregate: HostfullyRealtyAggregate
  /** fetch data from the table: "hostfully_realty" using primary key columns */
  readonly hostfully_realty_by_pk?: Maybe<HostfullyRealty>
  /** fetch data from the table: "hostfully_realty_revision" */
  readonly hostfully_realty_revision: ReadonlyArray<HostfullyRealtyRevision>
  /** fetch aggregated fields from the table: "hostfully_realty_revision" */
  readonly hostfully_realty_revision_aggregate: HostfullyRealtyRevisionAggregate
  /** fetch data from the table: "hostfully_realty_revision" using primary key columns */
  readonly hostfully_realty_revision_by_pk?: Maybe<HostfullyRealtyRevision>
  /** fetch data from the table in a streaming manner : "hostfully_realty_revision" */
  readonly hostfully_realty_revision_stream: ReadonlyArray<HostfullyRealtyRevision>
  /** fetch data from the table in a streaming manner : "hostfully_realty" */
  readonly hostfully_realty_stream: ReadonlyArray<HostfullyRealty>
  /** fetch data from the table: "import_refresh_history" */
  readonly import_refresh_history: ReadonlyArray<ImportRefreshHistory>
  /** fetch aggregated fields from the table: "import_refresh_history" */
  readonly import_refresh_history_aggregate: ImportRefreshHistoryAggregate
  /** fetch data from the table: "import_refresh_history" using primary key columns */
  readonly import_refresh_history_by_pk?: Maybe<ImportRefreshHistory>
  /** fetch data from the table in a streaming manner : "import_refresh_history" */
  readonly import_refresh_history_stream: ReadonlyArray<ImportRefreshHistory>
  /** fetch data from the table: "import_refresh_request" */
  readonly import_refresh_request: ReadonlyArray<ImportRefreshRequest>
  /** fetch aggregated fields from the table: "import_refresh_request" */
  readonly import_refresh_request_aggregate: ImportRefreshRequestAggregate
  /** fetch data from the table: "import_refresh_request" using primary key columns */
  readonly import_refresh_request_by_pk?: Maybe<ImportRefreshRequest>
  /** fetch data from the table in a streaming manner : "import_refresh_request" */
  readonly import_refresh_request_stream: ReadonlyArray<ImportRefreshRequest>
  /** fetch data from the table: "import_request" */
  readonly import_request: ReadonlyArray<ImportRequest>
  /** fetch aggregated fields from the table: "import_request" */
  readonly import_request_aggregate: ImportRequestAggregate
  /** fetch data from the table: "import_request" using primary key columns */
  readonly import_request_by_pk?: Maybe<ImportRequest>
  /** fetch data from the table in a streaming manner : "import_request" */
  readonly import_request_stream: ReadonlyArray<ImportRequest>
  /** fetch data from the table: "invoice" */
  readonly invoice: ReadonlyArray<Invoice>
  /** fetch data from the table: "invoice_activity" */
  readonly invoice_activity: ReadonlyArray<InvoiceActivity>
  /** fetch aggregated fields from the table: "invoice_activity" */
  readonly invoice_activity_aggregate: InvoiceActivityAggregate
  /** fetch data from the table: "invoice_activity" using primary key columns */
  readonly invoice_activity_by_pk?: Maybe<InvoiceActivity>
  /** fetch data from the table: "invoice_activity_revision" */
  readonly invoice_activity_revision: ReadonlyArray<InvoiceActivityRevision>
  /** fetch aggregated fields from the table: "invoice_activity_revision" */
  readonly invoice_activity_revision_aggregate: InvoiceActivityRevisionAggregate
  /** fetch data from the table: "invoice_activity_revision" using primary key columns */
  readonly invoice_activity_revision_by_pk?: Maybe<InvoiceActivityRevision>
  /** fetch data from the table in a streaming manner : "invoice_activity_revision" */
  readonly invoice_activity_revision_stream: ReadonlyArray<InvoiceActivityRevision>
  /** fetch data from the table in a streaming manner : "invoice_activity" */
  readonly invoice_activity_stream: ReadonlyArray<InvoiceActivity>
  /** fetch aggregated fields from the table: "invoice" */
  readonly invoice_aggregate: InvoiceAggregate
  /** fetch data from the table: "invoice_booking" */
  readonly invoice_booking: ReadonlyArray<InvoiceBooking>
  /** fetch aggregated fields from the table: "invoice_booking" */
  readonly invoice_booking_aggregate: InvoiceBookingAggregate
  /** fetch data from the table: "invoice_booking" using primary key columns */
  readonly invoice_booking_by_pk?: Maybe<InvoiceBooking>
  /** fetch data from the table: "invoice_booking_revision" */
  readonly invoice_booking_revision: ReadonlyArray<InvoiceBookingRevision>
  /** fetch aggregated fields from the table: "invoice_booking_revision" */
  readonly invoice_booking_revision_aggregate: InvoiceBookingRevisionAggregate
  /** fetch data from the table: "invoice_booking_revision" using primary key columns */
  readonly invoice_booking_revision_by_pk?: Maybe<InvoiceBookingRevision>
  /** fetch data from the table in a streaming manner : "invoice_booking_revision" */
  readonly invoice_booking_revision_stream: ReadonlyArray<InvoiceBookingRevision>
  /** fetch data from the table in a streaming manner : "invoice_booking" */
  readonly invoice_booking_stream: ReadonlyArray<InvoiceBooking>
  /** fetch data from the table: "invoice" using primary key columns */
  readonly invoice_by_pk?: Maybe<Invoice>
  /** fetch data from the table: "invoice_email" */
  readonly invoice_email: ReadonlyArray<InvoiceEmail>
  /** fetch aggregated fields from the table: "invoice_email" */
  readonly invoice_email_aggregate: InvoiceEmailAggregate
  /** fetch data from the table: "invoice_email" using primary key columns */
  readonly invoice_email_by_pk?: Maybe<InvoiceEmail>
  /** fetch data from the table in a streaming manner : "invoice_email" */
  readonly invoice_email_stream: ReadonlyArray<InvoiceEmail>
  /** fetch data from the table: "invoice_revision" */
  readonly invoice_revision: ReadonlyArray<InvoiceRevision>
  /** fetch aggregated fields from the table: "invoice_revision" */
  readonly invoice_revision_aggregate: InvoiceRevisionAggregate
  /** fetch data from the table: "invoice_revision" using primary key columns */
  readonly invoice_revision_by_pk?: Maybe<InvoiceRevision>
  /** fetch data from the table in a streaming manner : "invoice_revision" */
  readonly invoice_revision_stream: ReadonlyArray<InvoiceRevision>
  /** fetch data from the table in a streaming manner : "invoice" */
  readonly invoice_stream: ReadonlyArray<Invoice>
  /** fetch data from the table: "invoice_valuation" */
  readonly invoice_valuation: ReadonlyArray<InvoiceValuation>
  /** fetch aggregated fields from the table: "invoice_valuation" */
  readonly invoice_valuation_aggregate: InvoiceValuationAggregate
  /** fetch data from the table: "invoice_valuation" using primary key columns */
  readonly invoice_valuation_by_pk?: Maybe<InvoiceValuation>
  /** fetch data from the table: "invoice_valuation_revision" */
  readonly invoice_valuation_revision: ReadonlyArray<InvoiceValuationRevision>
  /** fetch aggregated fields from the table: "invoice_valuation_revision" */
  readonly invoice_valuation_revision_aggregate: InvoiceValuationRevisionAggregate
  /** fetch data from the table: "invoice_valuation_revision" using primary key columns */
  readonly invoice_valuation_revision_by_pk?: Maybe<InvoiceValuationRevision>
  /** fetch data from the table in a streaming manner : "invoice_valuation_revision" */
  readonly invoice_valuation_revision_stream: ReadonlyArray<InvoiceValuationRevision>
  /** fetch data from the table in a streaming manner : "invoice_valuation" */
  readonly invoice_valuation_stream: ReadonlyArray<InvoiceValuation>
  /** fetch data from the table: "kooptian" */
  readonly kooptian: ReadonlyArray<Kooptian>
  /** fetch aggregated fields from the table: "kooptian" */
  readonly kooptian_aggregate: KooptianAggregate
  /** fetch data from the table: "kooptian" using primary key columns */
  readonly kooptian_by_pk?: Maybe<Kooptian>
  /** fetch data from the table: "kooptian_event" */
  readonly kooptian_event: ReadonlyArray<KooptianEvent>
  /** fetch aggregated fields from the table: "kooptian_event" */
  readonly kooptian_event_aggregate: KooptianEventAggregate
  /** fetch data from the table: "kooptian_event" using primary key columns */
  readonly kooptian_event_by_pk?: Maybe<KooptianEvent>
  /** fetch data from the table in a streaming manner : "kooptian_event" */
  readonly kooptian_event_stream: ReadonlyArray<KooptianEvent>
  /** fetch data from the table: "kooptian_revision" */
  readonly kooptian_revision: ReadonlyArray<KooptianRevision>
  /** fetch aggregated fields from the table: "kooptian_revision" */
  readonly kooptian_revision_aggregate: KooptianRevisionAggregate
  /** fetch data from the table: "kooptian_revision" using primary key columns */
  readonly kooptian_revision_by_pk?: Maybe<KooptianRevision>
  /** fetch data from the table in a streaming manner : "kooptian_revision" */
  readonly kooptian_revision_stream: ReadonlyArray<KooptianRevision>
  /** fetch data from the table in a streaming manner : "kooptian" */
  readonly kooptian_stream: ReadonlyArray<Kooptian>
  /** fetch data from the table: "realty" */
  readonly realty: ReadonlyArray<Realty>
  /** fetch aggregated fields from the table: "realty" */
  readonly realty_aggregate: RealtyAggregate
  /** fetch data from the table: "realty" using primary key columns */
  readonly realty_by_pk?: Maybe<Realty>
  /** fetch data from the table: "realty_revision" */
  readonly realty_revision: ReadonlyArray<RealtyRevision>
  /** fetch aggregated fields from the table: "realty_revision" */
  readonly realty_revision_aggregate: RealtyRevisionAggregate
  /** fetch data from the table: "realty_revision" using primary key columns */
  readonly realty_revision_by_pk?: Maybe<RealtyRevision>
  /** fetch data from the table in a streaming manner : "realty_revision" */
  readonly realty_revision_stream: ReadonlyArray<RealtyRevision>
  /** fetch data from the table in a streaming manner : "realty" */
  readonly realty_stream: ReadonlyArray<Realty>
  /** fetch data from the table: "req_rep_history" */
  readonly req_rep_history: ReadonlyArray<ReqRepHistory>
  /** fetch aggregated fields from the table: "req_rep_history" */
  readonly req_rep_history_aggregate: ReqRepHistoryAggregate
  /** fetch data from the table: "req_rep_history" using primary key columns */
  readonly req_rep_history_by_pk?: Maybe<ReqRepHistory>
  /** fetch data from the table in a streaming manner : "req_rep_history" */
  readonly req_rep_history_stream: ReadonlyArray<ReqRepHistory>
  /** fetch data from the table: "system_event" */
  readonly system_event: ReadonlyArray<SystemEvent>
  /** fetch aggregated fields from the table: "system_event" */
  readonly system_event_aggregate: SystemEventAggregate
  /** fetch data from the table: "system_event" using primary key columns */
  readonly system_event_by_pk?: Maybe<SystemEvent>
  /** fetch data from the table in a streaming manner : "system_event" */
  readonly system_event_stream: ReadonlyArray<SystemEvent>
  /** fetch data from the table: "time_zone" */
  readonly time_zone: ReadonlyArray<TimeZone>
  /** fetch aggregated fields from the table: "time_zone" */
  readonly time_zone_aggregate: TimeZoneAggregate
  /** fetch data from the table: "time_zone" using primary key columns */
  readonly time_zone_by_pk?: Maybe<TimeZone>
  /** fetch data from the table in a streaming manner : "time_zone" */
  readonly time_zone_stream: ReadonlyArray<TimeZone>
  /** fetch data from the table: "vendor_import_state" */
  readonly vendor_import_state: ReadonlyArray<VendorImportState>
  /** fetch aggregated fields from the table: "vendor_import_state" */
  readonly vendor_import_state_aggregate: VendorImportStateAggregate
  /** fetch data from the table: "vendor_import_state_blob_revision" */
  readonly vendor_import_state_blob_revision: ReadonlyArray<VendorImportStateBlobRevision>
  /** fetch aggregated fields from the table: "vendor_import_state_blob_revision" */
  readonly vendor_import_state_blob_revision_aggregate: VendorImportStateBlobRevisionAggregate
  /** fetch data from the table in a streaming manner : "vendor_import_state_blob_revision" */
  readonly vendor_import_state_blob_revision_stream: ReadonlyArray<VendorImportStateBlobRevision>
  /** fetch data from the table: "vendor_import_state" using primary key columns */
  readonly vendor_import_state_by_pk?: Maybe<VendorImportState>
  /** fetch data from the table in a streaming manner : "vendor_import_state" */
  readonly vendor_import_state_stream: ReadonlyArray<VendorImportState>
}

export type SubscriptionRootActivityArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

export type SubscriptionRootActivityAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityOrderBy>>
  where?: Maybe<ActivityBoolExp>
}

export type SubscriptionRootActivityByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootActivityRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityRevisionOrderBy>>
  where?: Maybe<ActivityRevisionBoolExp>
}

export type SubscriptionRootActivityRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ActivityRevisionOrderBy>>
  where?: Maybe<ActivityRevisionBoolExp>
}

export type SubscriptionRootActivityRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootActivityRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<ActivityRevisionStreamCursorInput>>
  where?: Maybe<ActivityRevisionBoolExp>
}

export type SubscriptionRootActivityStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<ActivityStreamCursorInput>>
  where?: Maybe<ActivityBoolExp>
}

export type SubscriptionRootBookingArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

export type SubscriptionRootBookingAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingOrderBy>>
  where?: Maybe<BookingBoolExp>
}

export type SubscriptionRootBookingByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootBookingRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

export type SubscriptionRootBookingRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingRevisionOrderBy>>
  where?: Maybe<BookingRevisionBoolExp>
}

export type SubscriptionRootBookingRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootBookingRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<BookingRevisionStreamCursorInput>>
  where?: Maybe<BookingRevisionBoolExp>
}

export type SubscriptionRootBookingStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<BookingStreamCursorInput>>
  where?: Maybe<BookingBoolExp>
}

export type SubscriptionRootBookingValuationArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationOrderBy>>
  where?: Maybe<BookingValuationBoolExp>
}

export type SubscriptionRootBookingValuationAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationOrderBy>>
  where?: Maybe<BookingValuationBoolExp>
}

export type SubscriptionRootBookingValuationByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootBookingValuationRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationRevisionOrderBy>>
  where?: Maybe<BookingValuationRevisionBoolExp>
}

export type SubscriptionRootBookingValuationRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<BookingValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<BookingValuationRevisionOrderBy>>
  where?: Maybe<BookingValuationRevisionBoolExp>
}

export type SubscriptionRootBookingValuationRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootBookingValuationRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<BookingValuationRevisionStreamCursorInput>>
  where?: Maybe<BookingValuationRevisionBoolExp>
}

export type SubscriptionRootBookingValuationStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<BookingValuationStreamCursorInput>>
  where?: Maybe<BookingValuationBoolExp>
}

export type SubscriptionRootClientArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientOrderBy>>
  where?: Maybe<ClientBoolExp>
}

export type SubscriptionRootClientAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientOrderBy>>
  where?: Maybe<ClientBoolExp>
}

export type SubscriptionRootClientByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootClientRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientRevisionOrderBy>>
  where?: Maybe<ClientRevisionBoolExp>
}

export type SubscriptionRootClientRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ClientRevisionOrderBy>>
  where?: Maybe<ClientRevisionBoolExp>
}

export type SubscriptionRootClientRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootClientRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<ClientRevisionStreamCursorInput>>
  where?: Maybe<ClientRevisionBoolExp>
}

export type SubscriptionRootClientStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<ClientStreamCursorInput>>
  where?: Maybe<ClientBoolExp>
}

export type SubscriptionRootHostfullyBookingLeadArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingLeadSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingLeadOrderBy>>
  where?: Maybe<HostfullyBookingLeadBoolExp>
}

export type SubscriptionRootHostfullyBookingLeadAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingLeadSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingLeadOrderBy>>
  where?: Maybe<HostfullyBookingLeadBoolExp>
}

export type SubscriptionRootHostfullyBookingLeadByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

export type SubscriptionRootHostfullyBookingLeadRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionOrderBy>>
  where?: Maybe<HostfullyBookingLeadRevisionBoolExp>
}

export type SubscriptionRootHostfullyBookingLeadRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingLeadRevisionOrderBy>>
  where?: Maybe<HostfullyBookingLeadRevisionBoolExp>
}

export type SubscriptionRootHostfullyBookingLeadRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootHostfullyBookingLeadRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<HostfullyBookingLeadRevisionStreamCursorInput>>
  where?: Maybe<HostfullyBookingLeadRevisionBoolExp>
}

export type SubscriptionRootHostfullyBookingLeadStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<HostfullyBookingLeadStreamCursorInput>>
  where?: Maybe<HostfullyBookingLeadBoolExp>
}

export type SubscriptionRootHostfullyBookingOrderArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingOrderSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingOrderOrderBy>>
  where?: Maybe<HostfullyBookingOrderBoolExp>
}

export type SubscriptionRootHostfullyBookingOrderAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingOrderSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingOrderOrderBy>>
  where?: Maybe<HostfullyBookingOrderBoolExp>
}

export type SubscriptionRootHostfullyBookingOrderByPkArgs = {
  hostfully_lead_id: Scalars["uuid"]
}

export type SubscriptionRootHostfullyBookingOrderRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionOrderBy>>
  where?: Maybe<HostfullyBookingOrderRevisionBoolExp>
}

export type SubscriptionRootHostfullyBookingOrderRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyBookingOrderRevisionOrderBy>>
  where?: Maybe<HostfullyBookingOrderRevisionBoolExp>
}

export type SubscriptionRootHostfullyBookingOrderRevisionByPkArgs = {
  hostfully_lead_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootHostfullyBookingOrderRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<HostfullyBookingOrderRevisionStreamCursorInput>>
  where?: Maybe<HostfullyBookingOrderRevisionBoolExp>
}

export type SubscriptionRootHostfullyBookingOrderStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<HostfullyBookingOrderStreamCursorInput>>
  where?: Maybe<HostfullyBookingOrderBoolExp>
}

export type SubscriptionRootHostfullyClientArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyClientOrderBy>>
  where?: Maybe<HostfullyClientBoolExp>
}

export type SubscriptionRootHostfullyClientAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyClientSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyClientOrderBy>>
  where?: Maybe<HostfullyClientBoolExp>
}

export type SubscriptionRootHostfullyClientByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

export type SubscriptionRootHostfullyClientRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyClientRevisionOrderBy>>
  where?: Maybe<HostfullyClientRevisionBoolExp>
}

export type SubscriptionRootHostfullyClientRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyClientRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyClientRevisionOrderBy>>
  where?: Maybe<HostfullyClientRevisionBoolExp>
}

export type SubscriptionRootHostfullyClientRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootHostfullyClientRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<HostfullyClientRevisionStreamCursorInput>>
  where?: Maybe<HostfullyClientRevisionBoolExp>
}

export type SubscriptionRootHostfullyClientStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<HostfullyClientStreamCursorInput>>
  where?: Maybe<HostfullyClientBoolExp>
}

export type SubscriptionRootHostfullyRealtyArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyRealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyRealtyOrderBy>>
  where?: Maybe<HostfullyRealtyBoolExp>
}

export type SubscriptionRootHostfullyRealtyAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyRealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyRealtyOrderBy>>
  where?: Maybe<HostfullyRealtyBoolExp>
}

export type SubscriptionRootHostfullyRealtyByPkArgs = {
  hostfully_id: Scalars["uuid"]
}

export type SubscriptionRootHostfullyRealtyRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyRealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyRealtyRevisionOrderBy>>
  where?: Maybe<HostfullyRealtyRevisionBoolExp>
}

export type SubscriptionRootHostfullyRealtyRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<HostfullyRealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<HostfullyRealtyRevisionOrderBy>>
  where?: Maybe<HostfullyRealtyRevisionBoolExp>
}

export type SubscriptionRootHostfullyRealtyRevisionByPkArgs = {
  hostfully_id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootHostfullyRealtyRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<HostfullyRealtyRevisionStreamCursorInput>>
  where?: Maybe<HostfullyRealtyRevisionBoolExp>
}

export type SubscriptionRootHostfullyRealtyStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<HostfullyRealtyStreamCursorInput>>
  where?: Maybe<HostfullyRealtyBoolExp>
}

export type SubscriptionRootImportRefreshHistoryArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRefreshHistorySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRefreshHistoryOrderBy>>
  where?: Maybe<ImportRefreshHistoryBoolExp>
}

export type SubscriptionRootImportRefreshHistoryAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRefreshHistorySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRefreshHistoryOrderBy>>
  where?: Maybe<ImportRefreshHistoryBoolExp>
}

export type SubscriptionRootImportRefreshHistoryByPkArgs = {
  kooptian_id: Scalars["uuid"]
  vendor: Scalars["String"]
  vendor_key: Scalars["String"]
}

export type SubscriptionRootImportRefreshHistoryStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<ImportRefreshHistoryStreamCursorInput>>
  where?: Maybe<ImportRefreshHistoryBoolExp>
}

export type SubscriptionRootImportRefreshRequestArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRefreshRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRefreshRequestOrderBy>>
  where?: Maybe<ImportRefreshRequestBoolExp>
}

export type SubscriptionRootImportRefreshRequestAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRefreshRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRefreshRequestOrderBy>>
  where?: Maybe<ImportRefreshRequestBoolExp>
}

export type SubscriptionRootImportRefreshRequestByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootImportRefreshRequestStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<ImportRefreshRequestStreamCursorInput>>
  where?: Maybe<ImportRefreshRequestBoolExp>
}

export type SubscriptionRootImportRequestArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRequestOrderBy>>
  where?: Maybe<ImportRequestBoolExp>
}

export type SubscriptionRootImportRequestAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRequestOrderBy>>
  where?: Maybe<ImportRequestBoolExp>
}

export type SubscriptionRootImportRequestByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootImportRequestStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<ImportRequestStreamCursorInput>>
  where?: Maybe<ImportRequestBoolExp>
}

export type SubscriptionRootInvoiceArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

export type SubscriptionRootInvoiceActivityArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

export type SubscriptionRootInvoiceActivityAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivitySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityOrderBy>>
  where?: Maybe<InvoiceActivityBoolExp>
}

export type SubscriptionRootInvoiceActivityByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootInvoiceActivityRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityRevisionOrderBy>>
  where?: Maybe<InvoiceActivityRevisionBoolExp>
}

export type SubscriptionRootInvoiceActivityRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceActivityRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceActivityRevisionOrderBy>>
  where?: Maybe<InvoiceActivityRevisionBoolExp>
}

export type SubscriptionRootInvoiceActivityRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootInvoiceActivityRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceActivityRevisionStreamCursorInput>>
  where?: Maybe<InvoiceActivityRevisionBoolExp>
}

export type SubscriptionRootInvoiceActivityStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceActivityStreamCursorInput>>
  where?: Maybe<InvoiceActivityBoolExp>
}

export type SubscriptionRootInvoiceAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceOrderBy>>
  where?: Maybe<InvoiceBoolExp>
}

export type SubscriptionRootInvoiceBookingArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

export type SubscriptionRootInvoiceBookingAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingOrderBy>>
  where?: Maybe<InvoiceBookingBoolExp>
}

export type SubscriptionRootInvoiceBookingByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootInvoiceBookingRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingRevisionOrderBy>>
  where?: Maybe<InvoiceBookingRevisionBoolExp>
}

export type SubscriptionRootInvoiceBookingRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceBookingRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceBookingRevisionOrderBy>>
  where?: Maybe<InvoiceBookingRevisionBoolExp>
}

export type SubscriptionRootInvoiceBookingRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootInvoiceBookingRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceBookingRevisionStreamCursorInput>>
  where?: Maybe<InvoiceBookingRevisionBoolExp>
}

export type SubscriptionRootInvoiceBookingStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceBookingStreamCursorInput>>
  where?: Maybe<InvoiceBookingBoolExp>
}

export type SubscriptionRootInvoiceByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootInvoiceEmailArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceEmailOrderBy>>
  where?: Maybe<InvoiceEmailBoolExp>
}

export type SubscriptionRootInvoiceEmailAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceEmailSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceEmailOrderBy>>
  where?: Maybe<InvoiceEmailBoolExp>
}

export type SubscriptionRootInvoiceEmailByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootInvoiceEmailStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceEmailStreamCursorInput>>
  where?: Maybe<InvoiceEmailBoolExp>
}

export type SubscriptionRootInvoiceRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceRevisionOrderBy>>
  where?: Maybe<InvoiceRevisionBoolExp>
}

export type SubscriptionRootInvoiceRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceRevisionOrderBy>>
  where?: Maybe<InvoiceRevisionBoolExp>
}

export type SubscriptionRootInvoiceRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootInvoiceRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceRevisionStreamCursorInput>>
  where?: Maybe<InvoiceRevisionBoolExp>
}

export type SubscriptionRootInvoiceStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceStreamCursorInput>>
  where?: Maybe<InvoiceBoolExp>
}

export type SubscriptionRootInvoiceValuationArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationOrderBy>>
  where?: Maybe<InvoiceValuationBoolExp>
}

export type SubscriptionRootInvoiceValuationAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationOrderBy>>
  where?: Maybe<InvoiceValuationBoolExp>
}

export type SubscriptionRootInvoiceValuationByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootInvoiceValuationRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationRevisionOrderBy>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

export type SubscriptionRootInvoiceValuationRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<InvoiceValuationRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<InvoiceValuationRevisionOrderBy>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

export type SubscriptionRootInvoiceValuationRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootInvoiceValuationRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceValuationRevisionStreamCursorInput>>
  where?: Maybe<InvoiceValuationRevisionBoolExp>
}

export type SubscriptionRootInvoiceValuationStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<InvoiceValuationStreamCursorInput>>
  where?: Maybe<InvoiceValuationBoolExp>
}

export type SubscriptionRootKooptianArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianOrderBy>>
  where?: Maybe<KooptianBoolExp>
}

export type SubscriptionRootKooptianAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianOrderBy>>
  where?: Maybe<KooptianBoolExp>
}

export type SubscriptionRootKooptianByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootKooptianEventArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianEventOrderBy>>
  where?: Maybe<KooptianEventBoolExp>
}

export type SubscriptionRootKooptianEventAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianEventOrderBy>>
  where?: Maybe<KooptianEventBoolExp>
}

export type SubscriptionRootKooptianEventByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootKooptianEventStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<KooptianEventStreamCursorInput>>
  where?: Maybe<KooptianEventBoolExp>
}

export type SubscriptionRootKooptianRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianRevisionOrderBy>>
  where?: Maybe<KooptianRevisionBoolExp>
}

export type SubscriptionRootKooptianRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<KooptianRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<KooptianRevisionOrderBy>>
  where?: Maybe<KooptianRevisionBoolExp>
}

export type SubscriptionRootKooptianRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootKooptianRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<KooptianRevisionStreamCursorInput>>
  where?: Maybe<KooptianRevisionBoolExp>
}

export type SubscriptionRootKooptianStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<KooptianStreamCursorInput>>
  where?: Maybe<KooptianBoolExp>
}

export type SubscriptionRootRealtyArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

export type SubscriptionRootRealtyAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyOrderBy>>
  where?: Maybe<RealtyBoolExp>
}

export type SubscriptionRootRealtyByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootRealtyRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyRevisionOrderBy>>
  where?: Maybe<RealtyRevisionBoolExp>
}

export type SubscriptionRootRealtyRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<RealtyRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<RealtyRevisionOrderBy>>
  where?: Maybe<RealtyRevisionBoolExp>
}

export type SubscriptionRootRealtyRevisionByPkArgs = {
  id: Scalars["uuid"]
  revision: Scalars["Int"]
}

export type SubscriptionRootRealtyRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<RealtyRevisionStreamCursorInput>>
  where?: Maybe<RealtyRevisionBoolExp>
}

export type SubscriptionRootRealtyStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<RealtyStreamCursorInput>>
  where?: Maybe<RealtyBoolExp>
}

export type SubscriptionRootReqRepHistoryArgs = {
  distinct_on?: Maybe<ReadonlyArray<ReqRepHistorySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ReqRepHistoryOrderBy>>
  where?: Maybe<ReqRepHistoryBoolExp>
}

export type SubscriptionRootReqRepHistoryAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ReqRepHistorySelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ReqRepHistoryOrderBy>>
  where?: Maybe<ReqRepHistoryBoolExp>
}

export type SubscriptionRootReqRepHistoryByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootReqRepHistoryStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<ReqRepHistoryStreamCursorInput>>
  where?: Maybe<ReqRepHistoryBoolExp>
}

export type SubscriptionRootSystemEventArgs = {
  distinct_on?: Maybe<ReadonlyArray<SystemEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<SystemEventOrderBy>>
  where?: Maybe<SystemEventBoolExp>
}

export type SubscriptionRootSystemEventAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<SystemEventSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<SystemEventOrderBy>>
  where?: Maybe<SystemEventBoolExp>
}

export type SubscriptionRootSystemEventByPkArgs = {
  id: Scalars["uuid"]
}

export type SubscriptionRootSystemEventStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<SystemEventStreamCursorInput>>
  where?: Maybe<SystemEventBoolExp>
}

export type SubscriptionRootTimeZoneArgs = {
  distinct_on?: Maybe<ReadonlyArray<TimeZoneSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<TimeZoneOrderBy>>
  where?: Maybe<TimeZoneBoolExp>
}

export type SubscriptionRootTimeZoneAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<TimeZoneSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<TimeZoneOrderBy>>
  where?: Maybe<TimeZoneBoolExp>
}

export type SubscriptionRootTimeZoneByPkArgs = {
  latitude: Scalars["numeric"]
  longitude: Scalars["numeric"]
}

export type SubscriptionRootTimeZoneStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<TimeZoneStreamCursorInput>>
  where?: Maybe<TimeZoneBoolExp>
}

export type SubscriptionRootVendorImportStateArgs = {
  distinct_on?: Maybe<ReadonlyArray<VendorImportStateSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<VendorImportStateOrderBy>>
  where?: Maybe<VendorImportStateBoolExp>
}

export type SubscriptionRootVendorImportStateAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<VendorImportStateSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<VendorImportStateOrderBy>>
  where?: Maybe<VendorImportStateBoolExp>
}

export type SubscriptionRootVendorImportStateBlobRevisionArgs = {
  distinct_on?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionOrderBy>>
  where?: Maybe<VendorImportStateBlobRevisionBoolExp>
}

export type SubscriptionRootVendorImportStateBlobRevisionAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionOrderBy>>
  where?: Maybe<VendorImportStateBlobRevisionBoolExp>
}

export type SubscriptionRootVendorImportStateBlobRevisionStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<VendorImportStateBlobRevisionStreamCursorInput>>
  where?: Maybe<VendorImportStateBlobRevisionBoolExp>
}

export type SubscriptionRootVendorImportStateByPkArgs = {
  vendor: Scalars["String"]
  vendor_key: Scalars["String"]
}

export type SubscriptionRootVendorImportStateStreamArgs = {
  batch_size: Scalars["Int"]
  cursor: ReadonlyArray<Maybe<VendorImportStateStreamCursorInput>>
  where?: Maybe<VendorImportStateBoolExp>
}

/** System event reporting for debug purposes, metrics, and health checks. */
export type SystemEvent = {
  readonly __typename?: "system_event"
  readonly detail: Scalars["jsonb"]
  readonly id: Scalars["uuid"]
  /** one of: jooptick-ignite, jooptick-imp, fooptick, fe */
  readonly service_name: Scalars["String"]
  readonly severity: Scalars["Int"]
  readonly topic: Scalars["String"]
  readonly when_mentioned?: Maybe<Scalars["timestamptz"]>
  readonly when_observed: Scalars["timestamptz"]
  readonly when_persisted: Scalars["timestamptz"]
}

/** System event reporting for debug purposes, metrics, and health checks. */
export type SystemEventDetailArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "system_event" */
export type SystemEventAggregate = {
  readonly __typename?: "system_event_aggregate"
  readonly aggregate?: Maybe<SystemEventAggregateFields>
  readonly nodes: ReadonlyArray<SystemEvent>
}

/** aggregate fields of "system_event" */
export type SystemEventAggregateFields = {
  readonly __typename?: "system_event_aggregate_fields"
  readonly avg?: Maybe<SystemEventAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<SystemEventMaxFields>
  readonly min?: Maybe<SystemEventMinFields>
  readonly stddev?: Maybe<SystemEventStddevFields>
  readonly stddev_pop?: Maybe<SystemEventStddevPopFields>
  readonly stddev_samp?: Maybe<SystemEventStddevSampFields>
  readonly sum?: Maybe<SystemEventSumFields>
  readonly var_pop?: Maybe<SystemEventVarPopFields>
  readonly var_samp?: Maybe<SystemEventVarSampFields>
  readonly variance?: Maybe<SystemEventVarianceFields>
}

/** aggregate fields of "system_event" */
export type SystemEventAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<SystemEventSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type SystemEventAppendInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
}

/** aggregate avg on columns */
export type SystemEventAvgFields = {
  readonly __typename?: "system_event_avg_fields"
  readonly severity?: Maybe<Scalars["Float"]>
}

/** Boolean expression to filter rows from the table "system_event". All fields are combined with a logical 'AND'. */
export type SystemEventBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<SystemEventBoolExp>>
  readonly _not?: Maybe<SystemEventBoolExp>
  readonly _or?: Maybe<ReadonlyArray<SystemEventBoolExp>>
  readonly detail?: Maybe<JsonbComparisonExp>
  readonly id?: Maybe<UuidComparisonExp>
  readonly service_name?: Maybe<StringComparisonExp>
  readonly severity?: Maybe<IntComparisonExp>
  readonly topic?: Maybe<StringComparisonExp>
  readonly when_mentioned?: Maybe<TimestamptzComparisonExp>
  readonly when_observed?: Maybe<TimestamptzComparisonExp>
  readonly when_persisted?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "system_event" */
export enum SystemEventConstraint {
  /** unique or primary key constraint on columns "id" */
  SystemEventPkey = "system_event_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type SystemEventDeleteAtPathInput = {
  readonly detail?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type SystemEventDeleteElemInput = {
  readonly detail?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type SystemEventDeleteKeyInput = {
  readonly detail?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "system_event" */
export type SystemEventIncInput = {
  readonly severity?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "system_event" */
export type SystemEventInsertInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** one of: jooptick-ignite, jooptick-imp, fooptick, fe */
  readonly service_name?: Maybe<Scalars["String"]>
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_mentioned?: Maybe<Scalars["timestamptz"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type SystemEventMaxFields = {
  readonly __typename?: "system_event_max_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  /** one of: jooptick-ignite, jooptick-imp, fooptick, fe */
  readonly service_name?: Maybe<Scalars["String"]>
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_mentioned?: Maybe<Scalars["timestamptz"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type SystemEventMinFields = {
  readonly __typename?: "system_event_min_fields"
  readonly id?: Maybe<Scalars["uuid"]>
  /** one of: jooptick-ignite, jooptick-imp, fooptick, fe */
  readonly service_name?: Maybe<Scalars["String"]>
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_mentioned?: Maybe<Scalars["timestamptz"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "system_event" */
export type SystemEventMutationResponse = {
  readonly __typename?: "system_event_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<SystemEvent>
}

/** on_conflict condition type for table "system_event" */
export type SystemEventOnConflict = {
  readonly constraint: SystemEventConstraint
  readonly update_columns?: ReadonlyArray<SystemEventUpdateColumn>
  readonly where?: Maybe<SystemEventBoolExp>
}

/** Ordering options when selecting data from "system_event". */
export type SystemEventOrderBy = {
  readonly detail?: Maybe<OrderBy>
  readonly id?: Maybe<OrderBy>
  readonly service_name?: Maybe<OrderBy>
  readonly severity?: Maybe<OrderBy>
  readonly topic?: Maybe<OrderBy>
  readonly when_mentioned?: Maybe<OrderBy>
  readonly when_observed?: Maybe<OrderBy>
  readonly when_persisted?: Maybe<OrderBy>
}

/** primary key columns input for table: system_event */
export type SystemEventPkColumnsInput = {
  readonly id: Scalars["uuid"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type SystemEventPrependInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "system_event" */
export enum SystemEventSelectColumn {
  /** column name */
  Detail = "detail",
  /** column name */
  Id = "id",
  /** column name */
  ServiceName = "service_name",
  /** column name */
  Severity = "severity",
  /** column name */
  Topic = "topic",
  /** column name */
  WhenMentioned = "when_mentioned",
  /** column name */
  WhenObserved = "when_observed",
  /** column name */
  WhenPersisted = "when_persisted",
}

/** input type for updating data in table "system_event" */
export type SystemEventSetInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** one of: jooptick-ignite, jooptick-imp, fooptick, fe */
  readonly service_name?: Maybe<Scalars["String"]>
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_mentioned?: Maybe<Scalars["timestamptz"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type SystemEventStddevFields = {
  readonly __typename?: "system_event_stddev_fields"
  readonly severity?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_pop on columns */
export type SystemEventStddevPopFields = {
  readonly __typename?: "system_event_stddev_pop_fields"
  readonly severity?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_samp on columns */
export type SystemEventStddevSampFields = {
  readonly __typename?: "system_event_stddev_samp_fields"
  readonly severity?: Maybe<Scalars["Float"]>
}

/** Streaming cursor of the table "system_event" */
export type SystemEventStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: SystemEventStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type SystemEventStreamCursorValueInput = {
  readonly detail?: Maybe<Scalars["jsonb"]>
  readonly id?: Maybe<Scalars["uuid"]>
  /** one of: jooptick-ignite, jooptick-imp, fooptick, fe */
  readonly service_name?: Maybe<Scalars["String"]>
  readonly severity?: Maybe<Scalars["Int"]>
  readonly topic?: Maybe<Scalars["String"]>
  readonly when_mentioned?: Maybe<Scalars["timestamptz"]>
  readonly when_observed?: Maybe<Scalars["timestamptz"]>
  readonly when_persisted?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type SystemEventSumFields = {
  readonly __typename?: "system_event_sum_fields"
  readonly severity?: Maybe<Scalars["Int"]>
}

/** update columns of table "system_event" */
export enum SystemEventUpdateColumn {
  /** column name */
  Detail = "detail",
  /** column name */
  Id = "id",
  /** column name */
  ServiceName = "service_name",
  /** column name */
  Severity = "severity",
  /** column name */
  Topic = "topic",
  /** column name */
  WhenMentioned = "when_mentioned",
  /** column name */
  WhenObserved = "when_observed",
  /** column name */
  WhenPersisted = "when_persisted",
}

export type SystemEventUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<SystemEventAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<SystemEventDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<SystemEventDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<SystemEventDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<SystemEventIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<SystemEventPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<SystemEventSetInput>
  readonly where: SystemEventBoolExp
}

/** aggregate var_pop on columns */
export type SystemEventVarPopFields = {
  readonly __typename?: "system_event_var_pop_fields"
  readonly severity?: Maybe<Scalars["Float"]>
}

/** aggregate var_samp on columns */
export type SystemEventVarSampFields = {
  readonly __typename?: "system_event_var_samp_fields"
  readonly severity?: Maybe<Scalars["Float"]>
}

/** aggregate variance on columns */
export type SystemEventVarianceFields = {
  readonly __typename?: "system_event_variance_fields"
  readonly severity?: Maybe<Scalars["Float"]>
}

/** cache of time zone ids */
export type TimeZone = {
  readonly __typename?: "time_zone"
  readonly latitude: Scalars["numeric"]
  readonly longitude: Scalars["numeric"]
  readonly time_zone_id: Scalars["String"]
}

/** aggregated selection of "time_zone" */
export type TimeZoneAggregate = {
  readonly __typename?: "time_zone_aggregate"
  readonly aggregate?: Maybe<TimeZoneAggregateFields>
  readonly nodes: ReadonlyArray<TimeZone>
}

/** aggregate fields of "time_zone" */
export type TimeZoneAggregateFields = {
  readonly __typename?: "time_zone_aggregate_fields"
  readonly avg?: Maybe<TimeZoneAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<TimeZoneMaxFields>
  readonly min?: Maybe<TimeZoneMinFields>
  readonly stddev?: Maybe<TimeZoneStddevFields>
  readonly stddev_pop?: Maybe<TimeZoneStddevPopFields>
  readonly stddev_samp?: Maybe<TimeZoneStddevSampFields>
  readonly sum?: Maybe<TimeZoneSumFields>
  readonly var_pop?: Maybe<TimeZoneVarPopFields>
  readonly var_samp?: Maybe<TimeZoneVarSampFields>
  readonly variance?: Maybe<TimeZoneVarianceFields>
}

/** aggregate fields of "time_zone" */
export type TimeZoneAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<TimeZoneSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** aggregate avg on columns */
export type TimeZoneAvgFields = {
  readonly __typename?: "time_zone_avg_fields"
  readonly latitude?: Maybe<Scalars["Float"]>
  readonly longitude?: Maybe<Scalars["Float"]>
}

/** Boolean expression to filter rows from the table "time_zone". All fields are combined with a logical 'AND'. */
export type TimeZoneBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<TimeZoneBoolExp>>
  readonly _not?: Maybe<TimeZoneBoolExp>
  readonly _or?: Maybe<ReadonlyArray<TimeZoneBoolExp>>
  readonly latitude?: Maybe<NumericComparisonExp>
  readonly longitude?: Maybe<NumericComparisonExp>
  readonly time_zone_id?: Maybe<StringComparisonExp>
}

/** unique or primary key constraints on table "time_zone" */
export enum TimeZoneConstraint {
  /** unique or primary key constraint on columns "longitude", "latitude" */
  TimeZoneLatitudeLongitudeKey = "time_zone_latitude_longitude_key",
  /** unique or primary key constraint on columns "longitude", "latitude" */
  TimeZonePkey = "time_zone_pkey",
}

/** input type for incrementing numeric columns in table "time_zone" */
export type TimeZoneIncInput = {
  readonly latitude?: Maybe<Scalars["numeric"]>
  readonly longitude?: Maybe<Scalars["numeric"]>
}

/** input type for inserting data into table "time_zone" */
export type TimeZoneInsertInput = {
  readonly latitude?: Maybe<Scalars["numeric"]>
  readonly longitude?: Maybe<Scalars["numeric"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type TimeZoneMaxFields = {
  readonly __typename?: "time_zone_max_fields"
  readonly latitude?: Maybe<Scalars["numeric"]>
  readonly longitude?: Maybe<Scalars["numeric"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate min on columns */
export type TimeZoneMinFields = {
  readonly __typename?: "time_zone_min_fields"
  readonly latitude?: Maybe<Scalars["numeric"]>
  readonly longitude?: Maybe<Scalars["numeric"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** response of any mutation on the table "time_zone" */
export type TimeZoneMutationResponse = {
  readonly __typename?: "time_zone_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<TimeZone>
}

/** on_conflict condition type for table "time_zone" */
export type TimeZoneOnConflict = {
  readonly constraint: TimeZoneConstraint
  readonly update_columns?: ReadonlyArray<TimeZoneUpdateColumn>
  readonly where?: Maybe<TimeZoneBoolExp>
}

/** Ordering options when selecting data from "time_zone". */
export type TimeZoneOrderBy = {
  readonly latitude?: Maybe<OrderBy>
  readonly longitude?: Maybe<OrderBy>
  readonly time_zone_id?: Maybe<OrderBy>
}

/** primary key columns input for table: time_zone */
export type TimeZonePkColumnsInput = {
  readonly latitude: Scalars["numeric"]
  readonly longitude: Scalars["numeric"]
}

/** select columns of table "time_zone" */
export enum TimeZoneSelectColumn {
  /** column name */
  Latitude = "latitude",
  /** column name */
  Longitude = "longitude",
  /** column name */
  TimeZoneId = "time_zone_id",
}

/** input type for updating data in table "time_zone" */
export type TimeZoneSetInput = {
  readonly latitude?: Maybe<Scalars["numeric"]>
  readonly longitude?: Maybe<Scalars["numeric"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type TimeZoneStddevFields = {
  readonly __typename?: "time_zone_stddev_fields"
  readonly latitude?: Maybe<Scalars["Float"]>
  readonly longitude?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_pop on columns */
export type TimeZoneStddevPopFields = {
  readonly __typename?: "time_zone_stddev_pop_fields"
  readonly latitude?: Maybe<Scalars["Float"]>
  readonly longitude?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_samp on columns */
export type TimeZoneStddevSampFields = {
  readonly __typename?: "time_zone_stddev_samp_fields"
  readonly latitude?: Maybe<Scalars["Float"]>
  readonly longitude?: Maybe<Scalars["Float"]>
}

/** Streaming cursor of the table "time_zone" */
export type TimeZoneStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: TimeZoneStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type TimeZoneStreamCursorValueInput = {
  readonly latitude?: Maybe<Scalars["numeric"]>
  readonly longitude?: Maybe<Scalars["numeric"]>
  readonly time_zone_id?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type TimeZoneSumFields = {
  readonly __typename?: "time_zone_sum_fields"
  readonly latitude?: Maybe<Scalars["numeric"]>
  readonly longitude?: Maybe<Scalars["numeric"]>
}

/** update columns of table "time_zone" */
export enum TimeZoneUpdateColumn {
  /** column name */
  Latitude = "latitude",
  /** column name */
  Longitude = "longitude",
  /** column name */
  TimeZoneId = "time_zone_id",
}

export type TimeZoneUpdates = {
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<TimeZoneIncInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<TimeZoneSetInput>
  readonly where: TimeZoneBoolExp
}

/** aggregate var_pop on columns */
export type TimeZoneVarPopFields = {
  readonly __typename?: "time_zone_var_pop_fields"
  readonly latitude?: Maybe<Scalars["Float"]>
  readonly longitude?: Maybe<Scalars["Float"]>
}

/** aggregate var_samp on columns */
export type TimeZoneVarSampFields = {
  readonly __typename?: "time_zone_var_samp_fields"
  readonly latitude?: Maybe<Scalars["Float"]>
  readonly longitude?: Maybe<Scalars["Float"]>
}

/** aggregate variance on columns */
export type TimeZoneVarianceFields = {
  readonly __typename?: "time_zone_variance_fields"
  readonly latitude?: Maybe<Scalars["Float"]>
  readonly longitude?: Maybe<Scalars["Float"]>
}

/** Boolean expression to compare columns of type "timestamptz". All fields are combined with logical 'AND'. */
export type TimestamptzComparisonExp = {
  readonly _eq?: Maybe<Scalars["timestamptz"]>
  readonly _gt?: Maybe<Scalars["timestamptz"]>
  readonly _gte?: Maybe<Scalars["timestamptz"]>
  readonly _in?: Maybe<ReadonlyArray<Scalars["timestamptz"]>>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  readonly _lt?: Maybe<Scalars["timestamptz"]>
  readonly _lte?: Maybe<Scalars["timestamptz"]>
  readonly _neq?: Maybe<Scalars["timestamptz"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["timestamptz"]>>
}

/** Boolean expression to compare columns of type "uuid". All fields are combined with logical 'AND'. */
export type UuidComparisonExp = {
  readonly _eq?: Maybe<Scalars["uuid"]>
  readonly _gt?: Maybe<Scalars["uuid"]>
  readonly _gte?: Maybe<Scalars["uuid"]>
  readonly _in?: Maybe<ReadonlyArray<Scalars["uuid"]>>
  readonly _is_null?: Maybe<Scalars["Boolean"]>
  readonly _lt?: Maybe<Scalars["uuid"]>
  readonly _lte?: Maybe<Scalars["uuid"]>
  readonly _neq?: Maybe<Scalars["uuid"]>
  readonly _nin?: Maybe<ReadonlyArray<Scalars["uuid"]>>
}

/** Where the vendor data goes. If multiple Kooptians use the same vendor key, they can share this data. */
export type VendorImportState = {
  readonly __typename?: "vendor_import_state"
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly ever_succeeded: Scalars["Boolean"]
  /** An array relationship */
  readonly import_requests: ReadonlyArray<ImportRequest>
  /** An aggregate relationship */
  readonly import_requests_aggregate: ImportRequestAggregate
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_succeeded: Scalars["Boolean"]
  readonly most_recent_terminated: Scalars["Boolean"]
  readonly vendor: Scalars["String"]
  readonly vendor_key: Scalars["String"]
  readonly version: Scalars["Int"]
  readonly version_ts: Scalars["timestamptz"]
}

/** Where the vendor data goes. If multiple Kooptians use the same vendor key, they can share this data. */
export type VendorImportStateBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** Where the vendor data goes. If multiple Kooptians use the same vendor key, they can share this data. */
export type VendorImportStateImportRequestsArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRequestOrderBy>>
  where?: Maybe<ImportRequestBoolExp>
}

/** Where the vendor data goes. If multiple Kooptians use the same vendor key, they can share this data. */
export type VendorImportStateImportRequestsAggregateArgs = {
  distinct_on?: Maybe<ReadonlyArray<ImportRequestSelectColumn>>
  limit?: Maybe<Scalars["Int"]>
  offset?: Maybe<Scalars["Int"]>
  order_by?: Maybe<ReadonlyArray<ImportRequestOrderBy>>
  where?: Maybe<ImportRequestBoolExp>
}

/** aggregated selection of "vendor_import_state" */
export type VendorImportStateAggregate = {
  readonly __typename?: "vendor_import_state_aggregate"
  readonly aggregate?: Maybe<VendorImportStateAggregateFields>
  readonly nodes: ReadonlyArray<VendorImportState>
}

/** aggregate fields of "vendor_import_state" */
export type VendorImportStateAggregateFields = {
  readonly __typename?: "vendor_import_state_aggregate_fields"
  readonly avg?: Maybe<VendorImportStateAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<VendorImportStateMaxFields>
  readonly min?: Maybe<VendorImportStateMinFields>
  readonly stddev?: Maybe<VendorImportStateStddevFields>
  readonly stddev_pop?: Maybe<VendorImportStateStddevPopFields>
  readonly stddev_samp?: Maybe<VendorImportStateStddevSampFields>
  readonly sum?: Maybe<VendorImportStateSumFields>
  readonly var_pop?: Maybe<VendorImportStateVarPopFields>
  readonly var_samp?: Maybe<VendorImportStateVarSampFields>
  readonly variance?: Maybe<VendorImportStateVarianceFields>
}

/** aggregate fields of "vendor_import_state" */
export type VendorImportStateAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<VendorImportStateSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type VendorImportStateAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** aggregate avg on columns */
export type VendorImportStateAvgFields = {
  readonly __typename?: "vendor_import_state_avg_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** columns and relationships of "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevision = {
  readonly __typename?: "vendor_import_state_blob_revision"
  readonly blob: Scalars["jsonb"]
  readonly revision: Scalars["Int"]
  readonly revision_ts: Scalars["timestamptz"]
  readonly vendor: Scalars["String"]
  readonly vendor_key: Scalars["String"]
}

/** columns and relationships of "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionBlobArgs = {
  path?: Maybe<Scalars["String"]>
}

/** aggregated selection of "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionAggregate = {
  readonly __typename?: "vendor_import_state_blob_revision_aggregate"
  readonly aggregate?: Maybe<VendorImportStateBlobRevisionAggregateFields>
  readonly nodes: ReadonlyArray<VendorImportStateBlobRevision>
}

/** aggregate fields of "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionAggregateFields = {
  readonly __typename?: "vendor_import_state_blob_revision_aggregate_fields"
  readonly avg?: Maybe<VendorImportStateBlobRevisionAvgFields>
  readonly count: Scalars["Int"]
  readonly max?: Maybe<VendorImportStateBlobRevisionMaxFields>
  readonly min?: Maybe<VendorImportStateBlobRevisionMinFields>
  readonly stddev?: Maybe<VendorImportStateBlobRevisionStddevFields>
  readonly stddev_pop?: Maybe<VendorImportStateBlobRevisionStddevPopFields>
  readonly stddev_samp?: Maybe<VendorImportStateBlobRevisionStddevSampFields>
  readonly sum?: Maybe<VendorImportStateBlobRevisionSumFields>
  readonly var_pop?: Maybe<VendorImportStateBlobRevisionVarPopFields>
  readonly var_samp?: Maybe<VendorImportStateBlobRevisionVarSampFields>
  readonly variance?: Maybe<VendorImportStateBlobRevisionVarianceFields>
}

/** aggregate fields of "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionAggregateFieldsCountArgs = {
  columns?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionSelectColumn>>
  distinct?: Maybe<Scalars["Boolean"]>
}

/** append existing jsonb value of filtered columns with new jsonb value */
export type VendorImportStateBlobRevisionAppendInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** aggregate avg on columns */
export type VendorImportStateBlobRevisionAvgFields = {
  readonly __typename?: "vendor_import_state_blob_revision_avg_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Boolean expression to filter rows from the table "vendor_import_state_blob_revision". All fields are combined with a logical 'AND'. */
export type VendorImportStateBlobRevisionBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionBoolExp>>
  readonly _not?: Maybe<VendorImportStateBlobRevisionBoolExp>
  readonly _or?: Maybe<ReadonlyArray<VendorImportStateBlobRevisionBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly revision?: Maybe<IntComparisonExp>
  readonly revision_ts?: Maybe<TimestamptzComparisonExp>
  readonly vendor?: Maybe<StringComparisonExp>
  readonly vendor_key?: Maybe<StringComparisonExp>
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type VendorImportStateBlobRevisionDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type VendorImportStateBlobRevisionDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type VendorImportStateBlobRevisionDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionIncInput = {
  readonly revision?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
}

/** aggregate max on columns */
export type VendorImportStateBlobRevisionMaxFields = {
  readonly __typename?: "vendor_import_state_blob_revision_max_fields"
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
}

/** aggregate min on columns */
export type VendorImportStateBlobRevisionMinFields = {
  readonly __typename?: "vendor_import_state_blob_revision_min_fields"
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
}

/** response of any mutation on the table "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionMutationResponse = {
  readonly __typename?: "vendor_import_state_blob_revision_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<VendorImportStateBlobRevision>
}

/** Ordering options when selecting data from "vendor_import_state_blob_revision". */
export type VendorImportStateBlobRevisionOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly revision?: Maybe<OrderBy>
  readonly revision_ts?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
  readonly vendor_key?: Maybe<OrderBy>
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type VendorImportStateBlobRevisionPrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "vendor_import_state_blob_revision" */
export enum VendorImportStateBlobRevisionSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  Revision = "revision",
  /** column name */
  RevisionTs = "revision_ts",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
}

/** input type for updating data in table "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
}

/** aggregate stddev on columns */
export type VendorImportStateBlobRevisionStddevFields = {
  readonly __typename?: "vendor_import_state_blob_revision_stddev_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_pop on columns */
export type VendorImportStateBlobRevisionStddevPopFields = {
  readonly __typename?: "vendor_import_state_blob_revision_stddev_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_samp on columns */
export type VendorImportStateBlobRevisionStddevSampFields = {
  readonly __typename?: "vendor_import_state_blob_revision_stddev_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Streaming cursor of the table "vendor_import_state_blob_revision" */
export type VendorImportStateBlobRevisionStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: VendorImportStateBlobRevisionStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type VendorImportStateBlobRevisionStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly revision?: Maybe<Scalars["Int"]>
  readonly revision_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
}

/** aggregate sum on columns */
export type VendorImportStateBlobRevisionSumFields = {
  readonly __typename?: "vendor_import_state_blob_revision_sum_fields"
  readonly revision?: Maybe<Scalars["Int"]>
}

export type VendorImportStateBlobRevisionUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<VendorImportStateBlobRevisionAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<VendorImportStateBlobRevisionDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<VendorImportStateBlobRevisionDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<VendorImportStateBlobRevisionDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<VendorImportStateBlobRevisionIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<VendorImportStateBlobRevisionPrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<VendorImportStateBlobRevisionSetInput>
  readonly where: VendorImportStateBlobRevisionBoolExp
}

/** aggregate var_pop on columns */
export type VendorImportStateBlobRevisionVarPopFields = {
  readonly __typename?: "vendor_import_state_blob_revision_var_pop_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate var_samp on columns */
export type VendorImportStateBlobRevisionVarSampFields = {
  readonly __typename?: "vendor_import_state_blob_revision_var_samp_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** aggregate variance on columns */
export type VendorImportStateBlobRevisionVarianceFields = {
  readonly __typename?: "vendor_import_state_blob_revision_variance_fields"
  readonly revision?: Maybe<Scalars["Float"]>
}

/** Boolean expression to filter rows from the table "vendor_import_state". All fields are combined with a logical 'AND'. */
export type VendorImportStateBoolExp = {
  readonly _and?: Maybe<ReadonlyArray<VendorImportStateBoolExp>>
  readonly _not?: Maybe<VendorImportStateBoolExp>
  readonly _or?: Maybe<ReadonlyArray<VendorImportStateBoolExp>>
  readonly blob?: Maybe<JsonbComparisonExp>
  readonly ever_succeeded?: Maybe<BooleanComparisonExp>
  readonly import_requests?: Maybe<ImportRequestBoolExp>
  readonly most_recent_attempt_ts?: Maybe<TimestamptzComparisonExp>
  readonly most_recent_succeeded?: Maybe<BooleanComparisonExp>
  readonly most_recent_terminated?: Maybe<BooleanComparisonExp>
  readonly vendor?: Maybe<StringComparisonExp>
  readonly vendor_key?: Maybe<StringComparisonExp>
  readonly version?: Maybe<IntComparisonExp>
  readonly version_ts?: Maybe<TimestamptzComparisonExp>
}

/** unique or primary key constraints on table "vendor_import_state" */
export enum VendorImportStateConstraint {
  /** unique or primary key constraint on columns "vendor_key", "vendor" */
  VendorBlobPkey = "vendor_blob_pkey",
}

/** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
export type VendorImportStateDeleteAtPathInput = {
  readonly blob?: Maybe<ReadonlyArray<Scalars["String"]>>
}

/** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
export type VendorImportStateDeleteElemInput = {
  readonly blob?: Maybe<Scalars["Int"]>
}

/** delete key/value pair or string element. key/value pairs are matched based on their key value */
export type VendorImportStateDeleteKeyInput = {
  readonly blob?: Maybe<Scalars["String"]>
}

/** input type for incrementing numeric columns in table "vendor_import_state" */
export type VendorImportStateIncInput = {
  readonly version?: Maybe<Scalars["Int"]>
}

/** input type for inserting data into table "vendor_import_state" */
export type VendorImportStateInsertInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly ever_succeeded?: Maybe<Scalars["Boolean"]>
  readonly import_requests?: Maybe<ImportRequestArrRelInsertInput>
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_succeeded?: Maybe<Scalars["Boolean"]>
  readonly most_recent_terminated?: Maybe<Scalars["Boolean"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
  readonly version_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate max on columns */
export type VendorImportStateMaxFields = {
  readonly __typename?: "vendor_import_state_max_fields"
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
  readonly version_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate min on columns */
export type VendorImportStateMinFields = {
  readonly __typename?: "vendor_import_state_min_fields"
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
  readonly version_ts?: Maybe<Scalars["timestamptz"]>
}

/** response of any mutation on the table "vendor_import_state" */
export type VendorImportStateMutationResponse = {
  readonly __typename?: "vendor_import_state_mutation_response"
  /** number of rows affected by the mutation */
  readonly affected_rows: Scalars["Int"]
  /** data from the rows affected by the mutation */
  readonly returning: ReadonlyArray<VendorImportState>
}

/** input type for inserting object relation for remote table "vendor_import_state" */
export type VendorImportStateObjRelInsertInput = {
  readonly data: VendorImportStateInsertInput
  /** upsert condition */
  readonly on_conflict?: Maybe<VendorImportStateOnConflict>
}

/** on_conflict condition type for table "vendor_import_state" */
export type VendorImportStateOnConflict = {
  readonly constraint: VendorImportStateConstraint
  readonly update_columns?: ReadonlyArray<VendorImportStateUpdateColumn>
  readonly where?: Maybe<VendorImportStateBoolExp>
}

/** Ordering options when selecting data from "vendor_import_state". */
export type VendorImportStateOrderBy = {
  readonly blob?: Maybe<OrderBy>
  readonly ever_succeeded?: Maybe<OrderBy>
  readonly import_requests_aggregate?: Maybe<ImportRequestAggregateOrderBy>
  readonly most_recent_attempt_ts?: Maybe<OrderBy>
  readonly most_recent_succeeded?: Maybe<OrderBy>
  readonly most_recent_terminated?: Maybe<OrderBy>
  readonly vendor?: Maybe<OrderBy>
  readonly vendor_key?: Maybe<OrderBy>
  readonly version?: Maybe<OrderBy>
  readonly version_ts?: Maybe<OrderBy>
}

/** primary key columns input for table: vendor_import_state */
export type VendorImportStatePkColumnsInput = {
  readonly vendor: Scalars["String"]
  readonly vendor_key: Scalars["String"]
}

/** prepend existing jsonb value of filtered columns with new jsonb value */
export type VendorImportStatePrependInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
}

/** select columns of table "vendor_import_state" */
export enum VendorImportStateSelectColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  EverSucceeded = "ever_succeeded",
  /** column name */
  MostRecentAttemptTs = "most_recent_attempt_ts",
  /** column name */
  MostRecentSucceeded = "most_recent_succeeded",
  /** column name */
  MostRecentTerminated = "most_recent_terminated",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
  /** column name */
  Version = "version",
  /** column name */
  VersionTs = "version_ts",
}

/** input type for updating data in table "vendor_import_state" */
export type VendorImportStateSetInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly ever_succeeded?: Maybe<Scalars["Boolean"]>
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_succeeded?: Maybe<Scalars["Boolean"]>
  readonly most_recent_terminated?: Maybe<Scalars["Boolean"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
  readonly version_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate stddev on columns */
export type VendorImportStateStddevFields = {
  readonly __typename?: "vendor_import_state_stddev_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_pop on columns */
export type VendorImportStateStddevPopFields = {
  readonly __typename?: "vendor_import_state_stddev_pop_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** aggregate stddev_samp on columns */
export type VendorImportStateStddevSampFields = {
  readonly __typename?: "vendor_import_state_stddev_samp_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** Streaming cursor of the table "vendor_import_state" */
export type VendorImportStateStreamCursorInput = {
  /** Stream column input with initial value */
  readonly initial_value: VendorImportStateStreamCursorValueInput
  /** cursor ordering */
  readonly ordering?: Maybe<CursorOrdering>
}

/** Initial value of the column from where the streaming should start */
export type VendorImportStateStreamCursorValueInput = {
  readonly blob?: Maybe<Scalars["jsonb"]>
  readonly ever_succeeded?: Maybe<Scalars["Boolean"]>
  readonly most_recent_attempt_ts?: Maybe<Scalars["timestamptz"]>
  readonly most_recent_succeeded?: Maybe<Scalars["Boolean"]>
  readonly most_recent_terminated?: Maybe<Scalars["Boolean"]>
  readonly vendor?: Maybe<Scalars["String"]>
  readonly vendor_key?: Maybe<Scalars["String"]>
  readonly version?: Maybe<Scalars["Int"]>
  readonly version_ts?: Maybe<Scalars["timestamptz"]>
}

/** aggregate sum on columns */
export type VendorImportStateSumFields = {
  readonly __typename?: "vendor_import_state_sum_fields"
  readonly version?: Maybe<Scalars["Int"]>
}

/** update columns of table "vendor_import_state" */
export enum VendorImportStateUpdateColumn {
  /** column name */
  Blob = "blob",
  /** column name */
  EverSucceeded = "ever_succeeded",
  /** column name */
  MostRecentAttemptTs = "most_recent_attempt_ts",
  /** column name */
  MostRecentSucceeded = "most_recent_succeeded",
  /** column name */
  MostRecentTerminated = "most_recent_terminated",
  /** column name */
  Vendor = "vendor",
  /** column name */
  VendorKey = "vendor_key",
  /** column name */
  Version = "version",
  /** column name */
  VersionTs = "version_ts",
}

export type VendorImportStateUpdates = {
  /** append existing jsonb value of filtered columns with new jsonb value */
  readonly _append?: Maybe<VendorImportStateAppendInput>
  /** delete the field or element with specified path (for JSON arrays, negative integers count from the end) */
  readonly _delete_at_path?: Maybe<VendorImportStateDeleteAtPathInput>
  /** delete the array element with specified index (negative integers count from the end). throws an error if top level container is not an array */
  readonly _delete_elem?: Maybe<VendorImportStateDeleteElemInput>
  /** delete key/value pair or string element. key/value pairs are matched based on their key value */
  readonly _delete_key?: Maybe<VendorImportStateDeleteKeyInput>
  /** increments the numeric columns with given value of the filtered values */
  readonly _inc?: Maybe<VendorImportStateIncInput>
  /** prepend existing jsonb value of filtered columns with new jsonb value */
  readonly _prepend?: Maybe<VendorImportStatePrependInput>
  /** sets the columns of the filtered rows to the given values */
  readonly _set?: Maybe<VendorImportStateSetInput>
  readonly where: VendorImportStateBoolExp
}

/** aggregate var_pop on columns */
export type VendorImportStateVarPopFields = {
  readonly __typename?: "vendor_import_state_var_pop_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** aggregate var_samp on columns */
export type VendorImportStateVarSampFields = {
  readonly __typename?: "vendor_import_state_var_samp_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

/** aggregate variance on columns */
export type VendorImportStateVarianceFields = {
  readonly __typename?: "vendor_import_state_variance_fields"
  readonly version?: Maybe<Scalars["Float"]>
}

export type InsertKooptianAlertMutationVariables = Exact<{
  alert: KooptianEventInsertInput
}>

export type InsertKooptianAlertMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_kooptian_event_one?: Maybe<
    { readonly __typename?: "kooptian_event" } & Pick<KooptianEvent, "id">
  >
}

export type InsertOrGetKooptianMutationVariables = Exact<{
  username: Scalars["String"]
  prefs: Scalars["jsonb"]
}>

export type InsertOrGetKooptianMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_kooptian?: Maybe<
    { readonly __typename?: "kooptian_mutation_response" } & {
      readonly returning: ReadonlyArray<{ readonly __typename?: "kooptian" } & Pick<Kooptian, "id">>
    }
  >
}

export type InitActivitiesQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitActivitiesQuery = { readonly __typename?: "query_root" } & {
  readonly activity: ReadonlyArray<
    { readonly __typename?: "activity" } & Pick<Activity, "cost_cents" | "details" | "name" | "id">
  >
}

export type StreamActivitiesSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamActivitiesSubscription = { readonly __typename?: "subscription_root" } & {
  readonly activity: ReadonlyArray<
    { readonly __typename?: "activity" } & Pick<Activity, "cost_cents" | "details" | "name" | "id">
  >
}

export type CreateActivityMutationVariables = Exact<{
  value: ActivityInsertInput
}>

export type CreateActivityMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_activity_one?: Maybe<
    { readonly __typename?: "activity" } & Pick<
      Activity,
      "kooptian_id" | "cost_cents" | "details" | "name"
    >
  >
}

export type InitFreshBookingsQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitFreshBookingsQuery = { readonly __typename?: "query_root" } & {
  readonly booking: ReadonlyArray<
    { readonly __typename?: "booking" } & Pick<
      Booking,
      | "id"
      | "start_ts"
      | "end_ts"
      | "status"
      | "guest_first_name"
      | "guest_last_name"
      | "revenue_cents"
      | "named_fees"
    > & {
        readonly realty_version?: Maybe<
          { readonly __typename?: "realty_revision" } & Pick<
            RealtyRevision,
            | "id"
            | "revision"
            | "address"
            | "name"
            | "time_zone_id"
            | "archived"
            | "cleaningFeeCents"
          > & {
              readonly client?: Maybe<
                { readonly __typename?: "client_revision" } & Pick<
                  ClientRevision,
                  | "id"
                  | "revision"
                  | "email"
                  | "first_name"
                  | "last_name"
                  | "phone_number"
                  | "management_rate"
                >
              >
            }
        >
      }
  >
}

export type StreamFreshBookingsSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamFreshBookingsSubscription = { readonly __typename?: "subscription_root" } & {
  readonly booking: ReadonlyArray<
    { readonly __typename?: "booking" } & Pick<
      Booking,
      | "id"
      | "start_ts"
      | "end_ts"
      | "status"
      | "guest_first_name"
      | "guest_last_name"
      | "revenue_cents"
      | "named_fees"
    > & {
        readonly realty_version?: Maybe<
          { readonly __typename?: "realty_revision" } & Pick<
            RealtyRevision,
            | "id"
            | "revision"
            | "address"
            | "name"
            | "time_zone_id"
            | "archived"
            | "cleaningFeeCents"
          > & {
              readonly client?: Maybe<
                { readonly __typename?: "client_revision" } & Pick<
                  ClientRevision,
                  | "id"
                  | "revision"
                  | "email"
                  | "first_name"
                  | "last_name"
                  | "phone_number"
                  | "management_rate"
                >
              >
            }
        >
      }
  >
}

export type InitBookingValuationsQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitBookingValuationsQuery = { readonly __typename?: "query_root" } & {
  readonly booking_valuation: ReadonlyArray<
    { readonly __typename?: "booking_valuation" } & Pick<
      BookingValuation,
      | "id"
      | "named_fee_formulas"
      | "net_income_formula"
      | "is_default"
      | "field_names"
      | "isPlaceholder"
    >
  >
}

export type StreamBookingValuationsSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamBookingValuationsSubscription = { readonly __typename?: "subscription_root" } & {
  readonly booking_valuation: ReadonlyArray<
    { readonly __typename?: "booking_valuation" } & Pick<
      BookingValuation,
      | "id"
      | "named_fee_formulas"
      | "net_income_formula"
      | "is_default"
      | "field_names"
      | "isPlaceholder"
    >
  >
}

export type InsertBookingValuationMutationVariables = Exact<{
  netIncomeFormula: Scalars["jsonb"]
  namedFeeFormulas: Scalars["jsonb"]
  kooptianId: Scalars["uuid"]
  isDefault: Scalars["Boolean"]
  isPlaceholder: Scalars["Boolean"]
}>

export type InsertBookingValuationMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_booking_valuation_one?: Maybe<
    { readonly __typename?: "booking_valuation" } & Pick<BookingValuation, "id">
  >
}

export type UpdateBookingValuationMutationVariables = Exact<{
  netIncomeFormula: Scalars["jsonb"]
  namedFeeFormulas: Scalars["jsonb"]
  isDefault: Scalars["Boolean"]
  id: Scalars["uuid"]
  isPlaceholder: Scalars["Boolean"]
}>

export type UpdateBookingValuationMutation = { readonly __typename?: "mutation_root" } & {
  readonly update_booking_valuation?: Maybe<
    { readonly __typename?: "booking_valuation_mutation_response" } & {
      readonly returning: ReadonlyArray<
        { readonly __typename?: "booking_valuation" } & Pick<
          BookingValuation,
          "named_fee_formulas" | "net_income_formula" | "id" | "is_default" | "isPlaceholder"
        >
      >
    }
  >
}

export type InitClientsQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitClientsQuery = { readonly __typename?: "query_root" } & {
  readonly client: ReadonlyArray<
    { readonly __typename?: "client" } & Pick<
      Client,
      "email" | "first_name" | "id" | "last_name" | "phone_number" | "prefs" | "management_rate"
    > & {
        readonly realties_aggregate: { readonly __typename?: "realty_aggregate" } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "realty_aggregate_fields" } & Pick<
              RealtyAggregateFields,
              "count"
            >
          >
        }
        readonly booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "id"
            | "named_fee_formulas"
            | "net_income_formula"
            | "is_default"
            | "field_names"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type StreamClientsSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamClientsSubscription = { readonly __typename?: "subscription_root" } & {
  readonly client: ReadonlyArray<
    { readonly __typename?: "client" } & Pick<
      Client,
      "email" | "first_name" | "id" | "last_name" | "phone_number" | "prefs" | "management_rate"
    > & {
        readonly realties_aggregate: { readonly __typename?: "realty_aggregate" } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "realty_aggregate_fields" } & Pick<
              RealtyAggregateFields,
              "count"
            >
          >
        }
        readonly booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "id"
            | "named_fee_formulas"
            | "net_income_formula"
            | "is_default"
            | "field_names"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type InitClientQueryVariables = Exact<{
  username: Scalars["String"]
  id: Scalars["uuid"]
}>

export type InitClientQuery = { readonly __typename?: "query_root" } & {
  readonly client: ReadonlyArray<
    { readonly __typename?: "client" } & Pick<
      Client,
      "email" | "first_name" | "id" | "last_name" | "phone_number" | "prefs" | "management_rate"
    > & {
        readonly realties_aggregate: { readonly __typename?: "realty_aggregate" } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "realty_aggregate_fields" } & Pick<
              RealtyAggregateFields,
              "count"
            >
          >
        }
        readonly booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "id"
            | "named_fee_formulas"
            | "net_income_formula"
            | "is_default"
            | "field_names"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type StreamClientSubscriptionVariables = Exact<{
  username: Scalars["String"]
  id: Scalars["uuid"]
}>

export type StreamClientSubscription = { readonly __typename?: "subscription_root" } & {
  readonly client: ReadonlyArray<
    { readonly __typename?: "client" } & Pick<
      Client,
      "email" | "first_name" | "id" | "last_name" | "phone_number" | "prefs" | "management_rate"
    > & {
        readonly realties_aggregate: { readonly __typename?: "realty_aggregate" } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "realty_aggregate_fields" } & Pick<
              RealtyAggregateFields,
              "count"
            >
          >
        }
        readonly booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "id"
            | "named_fee_formulas"
            | "net_income_formula"
            | "is_default"
            | "field_names"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type InitImportRefreshRequestQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitImportRefreshRequestQuery = { readonly __typename?: "query_root" } & {
  readonly import_refresh_request: ReadonlyArray<
    { readonly __typename?: "import_refresh_request" } & Pick<
      ImportRefreshRequest,
      | "id"
      | "did_succeed"
      | "needs_resurrection"
      | "rejection_remark"
      | "deadline"
      | "when_requested"
      | "when_terminated"
      | "when_acknowledged"
      | "requested_by_ignite"
    >
  >
}

export type StreamImportRefreshRequestSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamImportRefreshRequestSubscription = {
  readonly __typename?: "subscription_root"
} & {
  readonly import_refresh_request: ReadonlyArray<
    { readonly __typename?: "import_refresh_request" } & Pick<
      ImportRefreshRequest,
      | "id"
      | "did_succeed"
      | "needs_resurrection"
      | "rejection_remark"
      | "deadline"
      | "when_requested"
      | "when_terminated"
      | "when_acknowledged"
      | "requested_by_ignite"
    >
  >
}

export type StreamBookingCountSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamBookingCountSubscription = { readonly __typename?: "subscription_root" } & {
  readonly hostfully_booking_order_aggregate: {
    readonly __typename?: "hostfully_booking_order_aggregate"
  } & {
    readonly aggregate?: Maybe<
      { readonly __typename?: "hostfully_booking_order_aggregate_fields" } & Pick<
        HostfullyBookingOrderAggregateFields,
        "count"
      >
    >
  }
}

export type StreamImportStateHeavySubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamImportStateHeavySubscription = { readonly __typename?: "subscription_root" } & {
  readonly kooptian: ReadonlyArray<
    { readonly __typename?: "kooptian" } & {
      readonly import_requests: ReadonlyArray<
        { readonly __typename?: "import_request" } & Pick<
          ImportRequest,
          | "created_ts"
          | "id"
          | "ever_succeeded"
          | "most_recent_terminated"
          | "most_recent_succeeded"
          | "most_recent_summary"
        > & {
            readonly vendor_import_state?: Maybe<
              { readonly __typename?: "vendor_import_state" } & Pick<VendorImportState, "blob">
            >
          }
      >
      readonly booking_valuations: ReadonlyArray<
        { readonly __typename?: "booking_valuation" } & Pick<BookingValuation, "is_default">
      >
    }
  >
}

export type InitImportStateQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitImportStateQuery = { readonly __typename?: "query_root" } & {
  readonly kooptian: ReadonlyArray<
    { readonly __typename?: "kooptian" } & {
      readonly import_requests: ReadonlyArray<
        { readonly __typename?: "import_request" } & Pick<
          ImportRequest,
          | "created_ts"
          | "id"
          | "ever_succeeded"
          | "most_recent_attempt_ts"
          | "most_recent_terminated"
          | "most_recent_succeeded"
          | "most_recent_summary"
        >
      >
      readonly booking_valuations: ReadonlyArray<
        { readonly __typename?: "booking_valuation" } & Pick<BookingValuation, "is_default">
      >
    }
  >
}

export type StreamImportStateSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamImportStateSubscription = { readonly __typename?: "subscription_root" } & {
  readonly kooptian: ReadonlyArray<
    { readonly __typename?: "kooptian" } & {
      readonly import_requests: ReadonlyArray<
        { readonly __typename?: "import_request" } & Pick<
          ImportRequest,
          | "created_ts"
          | "id"
          | "ever_succeeded"
          | "most_recent_attempt_ts"
          | "most_recent_terminated"
          | "most_recent_succeeded"
          | "most_recent_summary"
        >
      >
      readonly booking_valuations: ReadonlyArray<
        { readonly __typename?: "booking_valuation" } & Pick<BookingValuation, "is_default">
      >
    }
  >
}

export type InsertImportRequestMutationVariables = Exact<{
  vendorKey: Scalars["String"]
  kooptianId: Scalars["uuid"]
  id: Scalars["uuid"]
}>

export type InsertImportRequestMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_import_request?: Maybe<
    { readonly __typename?: "import_request_mutation_response" } & {
      readonly returning: ReadonlyArray<
        { readonly __typename?: "import_request" } & Pick<ImportRequest, "id">
      >
    }
  >
  readonly delete_import_refresh_request?: Maybe<
    { readonly __typename?: "import_refresh_request_mutation_response" } & Pick<
      ImportRefreshRequestMutationResponse,
      "affected_rows"
    >
  >
  readonly insert_import_refresh_request?: Maybe<
    { readonly __typename?: "import_refresh_request_mutation_response" } & {
      readonly returning: ReadonlyArray<
        { readonly __typename?: "import_refresh_request" } & Pick<ImportRefreshRequest, "id">
      >
    }
  >
}

export type InsertImportRefreshRequestMutationVariables = Exact<{
  kooptianId: Scalars["uuid"]
  id: Scalars["uuid"]
}>

export type InsertImportRefreshRequestMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_import_refresh_request?: Maybe<
    { readonly __typename?: "import_refresh_request_mutation_response" } & {
      readonly returning: ReadonlyArray<
        { readonly __typename?: "import_refresh_request" } & Pick<
          ImportRefreshRequest,
          | "id"
          | "did_succeed"
          | "when_requested"
          | "when_acknowledged"
          | "when_terminated"
          | "needs_resurrection"
        >
      >
    }
  >
}

export type DeleteImportRefreshRequestMutationVariables = Exact<{
  id: Scalars["uuid"]
}>

export type DeleteImportRefreshRequestMutation = { readonly __typename?: "mutation_root" } & {
  readonly delete_import_refresh_request?: Maybe<
    { readonly __typename?: "import_refresh_request_mutation_response" } & Pick<
      ImportRefreshRequestMutationResponse,
      "affected_rows"
    >
  >
}

export type InsertInvoiceEmailMutationVariables = Exact<{
  id: Scalars["uuid"]
  batchId: Scalars["uuid"]
  invoiceId: Scalars["uuid"]
  invoiceRevision: Scalars["Int"]
  pdfSpec: Scalars["jsonb"]
}>

export type InsertInvoiceEmailMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_invoice_email_one?: Maybe<
    { readonly __typename?: "invoice_email" } & Pick<
      InvoiceEmail,
      | "id"
      | "when_requested"
      | "when_acked"
      | "when_failed"
      | "when_succeeded"
      | "rejection_remark"
      | "error_remark"
      | "invoice_revision"
    >
  >
}

export type InitInvoicesQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitInvoicesQuery = { readonly __typename?: "query_root" } & {
  readonly invoice: ReadonlyArray<
    { readonly __typename?: "invoice" } & Pick<
      Invoice,
      "name" | "archived" | "deleted" | "id" | "date"
    > & {
        readonly invoice_revisions_aggregate: {
          readonly __typename?: "invoice_revision_aggregate"
        } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "invoice_revision_aggregate_fields" } & {
              readonly max?: Maybe<
                { readonly __typename?: "invoice_revision_max_fields" } & Pick<
                  InvoiceRevisionMaxFields,
                  "revision"
                >
              >
            }
          >
        }
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "email"
            | "first_name"
            | "last_name"
            | "mailing_address"
            | "phone_number"
            | "management_rate"
            | "id"
            | "revision"
          > & {
              readonly kooptian?: Maybe<
                { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
              >
            }
        >
        readonly invoice_valuation_version?: Maybe<
          { readonly __typename?: "invoice_valuation_revision" } & Pick<
            InvoiceValuationRevision,
            "id" | "revision" | "formula" | "isDefault"
          >
        >
        readonly invoice_emails: ReadonlyArray<
          { readonly __typename?: "invoice_email" } & Pick<
            InvoiceEmail,
            | "id"
            | "when_requested"
            | "when_acked"
            | "when_failed"
            | "when_succeeded"
            | "rejection_remark"
            | "error_remark"
            | "invoice_revision"
          >
        >
        readonly default_booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "field_names"
            | "id"
            | "revision"
            | "is_default"
            | "named_fee_formulas"
            | "net_income_formula"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type StreamInvoicesSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamInvoicesSubscription = { readonly __typename?: "subscription_root" } & {
  readonly invoice: ReadonlyArray<
    { readonly __typename?: "invoice" } & Pick<
      Invoice,
      "name" | "archived" | "deleted" | "id" | "date"
    > & {
        readonly invoice_revisions_aggregate: {
          readonly __typename?: "invoice_revision_aggregate"
        } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "invoice_revision_aggregate_fields" } & {
              readonly max?: Maybe<
                { readonly __typename?: "invoice_revision_max_fields" } & Pick<
                  InvoiceRevisionMaxFields,
                  "revision"
                >
              >
            }
          >
        }
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "email"
            | "first_name"
            | "last_name"
            | "mailing_address"
            | "phone_number"
            | "management_rate"
            | "id"
            | "revision"
          > & {
              readonly kooptian?: Maybe<
                { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
              >
            }
        >
        readonly invoice_valuation_version?: Maybe<
          { readonly __typename?: "invoice_valuation_revision" } & Pick<
            InvoiceValuationRevision,
            "id" | "revision" | "formula" | "isDefault"
          >
        >
        readonly invoice_emails: ReadonlyArray<
          { readonly __typename?: "invoice_email" } & Pick<
            InvoiceEmail,
            | "id"
            | "when_requested"
            | "when_acked"
            | "when_failed"
            | "when_succeeded"
            | "rejection_remark"
            | "error_remark"
            | "invoice_revision"
          >
        >
        readonly default_booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "field_names"
            | "id"
            | "revision"
            | "is_default"
            | "named_fee_formulas"
            | "net_income_formula"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type InitInvoicesHeavyQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitInvoicesHeavyQuery = { readonly __typename?: "query_root" } & {
  readonly invoice: ReadonlyArray<
    { readonly __typename?: "invoice" } & Pick<
      Invoice,
      "name" | "archived" | "deleted" | "id" | "date"
    > & {
        readonly invoice_revisions_aggregate: {
          readonly __typename?: "invoice_revision_aggregate"
        } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "invoice_revision_aggregate_fields" } & {
              readonly max?: Maybe<
                { readonly __typename?: "invoice_revision_max_fields" } & Pick<
                  InvoiceRevisionMaxFields,
                  "revision"
                >
              >
            }
          >
        }
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "email"
            | "first_name"
            | "last_name"
            | "mailing_address"
            | "phone_number"
            | "management_rate"
            | "id"
            | "revision"
          > & {
              readonly kooptian?: Maybe<
                { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
              >
            }
        >
        readonly invoice_activities: ReadonlyArray<
          { readonly __typename?: "invoice_activity" } & Pick<
            InvoiceActivity,
            "id" | "deleted_from_invoice" | "happened_ts"
          > & {
              readonly realty_version?: Maybe<
                { readonly __typename?: "realty_revision" } & Pick<
                  RealtyRevision,
                  | "address"
                  | "name"
                  | "time_zone_id"
                  | "id"
                  | "revision"
                  | "cleaningFeeCents"
                  | "archived"
                >
              >
              readonly activity: { readonly __typename?: "activity" } & Pick<
                Activity,
                "name" | "cost_cents" | "details" | "id"
              >
            }
        >
        readonly invoice_bookings: ReadonlyArray<
          { readonly __typename?: "invoice_booking" } & Pick<
            InvoiceBooking,
            "deleted_from_invoice" | "id"
          > & {
              readonly booking_version?: Maybe<
                { readonly __typename?: "booking_revision" } & Pick<
                  BookingRevision,
                  | "id"
                  | "revision"
                  | "revision_ts"
                  | "end_ts"
                  | "start_ts"
                  | "status"
                  | "guest_first_name"
                  | "guest_last_name"
                  | "revenue_cents"
                  | "named_fees"
                > & {
                    readonly realty_version?: Maybe<
                      { readonly __typename?: "realty_revision" } & Pick<
                        RealtyRevision,
                        | "address"
                        | "name"
                        | "time_zone_id"
                        | "id"
                        | "revision"
                        | "cleaningFeeCents"
                        | "archived"
                      >
                    >
                    readonly hostfully_booking_lead_version?: Maybe<
                      { readonly __typename?: "hostfully_booking_lead_revision" } & Pick<
                        HostfullyBookingLeadRevision,
                        "hostfully_id" | "revision"
                      > & {
                          status: HostfullyBookingLeadRevision["blob"]
                          firstName: HostfullyBookingLeadRevision["blob"]
                          lastName: HostfullyBookingLeadRevision["blob"]
                        }
                    >
                    readonly hostfully_booking_order_version?: Maybe<
                      { readonly __typename?: "hostfully_booking_order_revision" } & Pick<
                        HostfullyBookingOrderRevision,
                        "hostfully_lead_id" | "revision" | "blob"
                      >
                    >
                  }
              >
              readonly booking_valuation_version?: Maybe<
                { readonly __typename?: "booking_valuation_revision" } & Pick<
                  BookingValuationRevision,
                  | "field_names"
                  | "id"
                  | "revision"
                  | "named_fee_formulas"
                  | "net_income_formula"
                  | "is_default"
                  | "isPlaceholder"
                >
              >
            }
        >
        readonly invoice_valuation_version?: Maybe<
          { readonly __typename?: "invoice_valuation_revision" } & Pick<
            InvoiceValuationRevision,
            "id" | "revision" | "formula" | "isDefault"
          >
        >
        readonly invoice_emails: ReadonlyArray<
          { readonly __typename?: "invoice_email" } & Pick<
            InvoiceEmail,
            | "id"
            | "when_requested"
            | "when_acked"
            | "when_failed"
            | "when_succeeded"
            | "rejection_remark"
            | "error_remark"
            | "invoice_revision"
          >
        >
        readonly default_booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "field_names"
            | "id"
            | "revision"
            | "is_default"
            | "named_fee_formulas"
            | "net_income_formula"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type StreamInvoicesHeavySubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamInvoicesHeavySubscription = { readonly __typename?: "subscription_root" } & {
  readonly invoice: ReadonlyArray<
    { readonly __typename?: "invoice" } & Pick<
      Invoice,
      "name" | "archived" | "deleted" | "id" | "date"
    > & {
        readonly invoice_revisions_aggregate: {
          readonly __typename?: "invoice_revision_aggregate"
        } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "invoice_revision_aggregate_fields" } & {
              readonly max?: Maybe<
                { readonly __typename?: "invoice_revision_max_fields" } & Pick<
                  InvoiceRevisionMaxFields,
                  "revision"
                >
              >
            }
          >
        }
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "email"
            | "first_name"
            | "last_name"
            | "mailing_address"
            | "phone_number"
            | "management_rate"
            | "id"
            | "revision"
          > & {
              readonly kooptian?: Maybe<
                { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
              >
            }
        >
        readonly invoice_activities: ReadonlyArray<
          { readonly __typename?: "invoice_activity" } & Pick<
            InvoiceActivity,
            "id" | "deleted_from_invoice" | "happened_ts"
          > & {
              readonly realty_version?: Maybe<
                { readonly __typename?: "realty_revision" } & Pick<
                  RealtyRevision,
                  | "address"
                  | "name"
                  | "time_zone_id"
                  | "id"
                  | "revision"
                  | "cleaningFeeCents"
                  | "archived"
                >
              >
              readonly activity: { readonly __typename?: "activity" } & Pick<
                Activity,
                "name" | "cost_cents" | "details" | "id"
              >
            }
        >
        readonly invoice_bookings: ReadonlyArray<
          { readonly __typename?: "invoice_booking" } & Pick<
            InvoiceBooking,
            "deleted_from_invoice" | "id"
          > & {
              readonly booking_version?: Maybe<
                { readonly __typename?: "booking_revision" } & Pick<
                  BookingRevision,
                  | "id"
                  | "revision"
                  | "revision_ts"
                  | "end_ts"
                  | "start_ts"
                  | "status"
                  | "guest_first_name"
                  | "guest_last_name"
                  | "revenue_cents"
                  | "named_fees"
                > & {
                    readonly realty_version?: Maybe<
                      { readonly __typename?: "realty_revision" } & Pick<
                        RealtyRevision,
                        | "address"
                        | "name"
                        | "time_zone_id"
                        | "id"
                        | "revision"
                        | "cleaningFeeCents"
                        | "archived"
                      >
                    >
                    readonly hostfully_booking_lead_version?: Maybe<
                      { readonly __typename?: "hostfully_booking_lead_revision" } & Pick<
                        HostfullyBookingLeadRevision,
                        "hostfully_id" | "revision"
                      > & {
                          status: HostfullyBookingLeadRevision["blob"]
                          firstName: HostfullyBookingLeadRevision["blob"]
                          lastName: HostfullyBookingLeadRevision["blob"]
                        }
                    >
                    readonly hostfully_booking_order_version?: Maybe<
                      { readonly __typename?: "hostfully_booking_order_revision" } & Pick<
                        HostfullyBookingOrderRevision,
                        "hostfully_lead_id" | "revision" | "blob"
                      >
                    >
                  }
              >
              readonly booking_valuation_version?: Maybe<
                { readonly __typename?: "booking_valuation_revision" } & Pick<
                  BookingValuationRevision,
                  | "field_names"
                  | "id"
                  | "revision"
                  | "named_fee_formulas"
                  | "net_income_formula"
                  | "is_default"
                  | "isPlaceholder"
                >
              >
            }
        >
        readonly invoice_valuation_version?: Maybe<
          { readonly __typename?: "invoice_valuation_revision" } & Pick<
            InvoiceValuationRevision,
            "id" | "revision" | "formula" | "isDefault"
          >
        >
        readonly invoice_emails: ReadonlyArray<
          { readonly __typename?: "invoice_email" } & Pick<
            InvoiceEmail,
            | "id"
            | "when_requested"
            | "when_acked"
            | "when_failed"
            | "when_succeeded"
            | "rejection_remark"
            | "error_remark"
            | "invoice_revision"
          >
        >
        readonly default_booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "field_names"
            | "id"
            | "revision"
            | "is_default"
            | "named_fee_formulas"
            | "net_income_formula"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type GetInvoiceQueryVariables = Exact<{
  username: Scalars["String"]
  id: Scalars["uuid"]
}>

export type GetInvoiceQuery = { readonly __typename?: "query_root" } & {
  readonly invoice: ReadonlyArray<
    { readonly __typename?: "invoice" } & Pick<
      Invoice,
      "name" | "archived" | "deleted" | "id" | "date"
    > & {
        readonly invoice_revisions_aggregate: {
          readonly __typename?: "invoice_revision_aggregate"
        } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "invoice_revision_aggregate_fields" } & {
              readonly max?: Maybe<
                { readonly __typename?: "invoice_revision_max_fields" } & Pick<
                  InvoiceRevisionMaxFields,
                  "revision"
                >
              >
            }
          >
        }
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "email"
            | "first_name"
            | "last_name"
            | "mailing_address"
            | "phone_number"
            | "management_rate"
            | "id"
            | "revision"
          > & {
              readonly kooptian?: Maybe<
                { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
              >
            }
        >
        readonly invoice_activities: ReadonlyArray<
          { readonly __typename?: "invoice_activity" } & Pick<
            InvoiceActivity,
            "id" | "deleted_from_invoice" | "happened_ts"
          > & {
              readonly realty_version?: Maybe<
                { readonly __typename?: "realty_revision" } & Pick<
                  RealtyRevision,
                  | "address"
                  | "name"
                  | "time_zone_id"
                  | "id"
                  | "revision"
                  | "cleaningFeeCents"
                  | "archived"
                >
              >
              readonly activity: { readonly __typename?: "activity" } & Pick<
                Activity,
                "name" | "cost_cents" | "details" | "id"
              >
            }
        >
        readonly invoice_bookings: ReadonlyArray<
          { readonly __typename?: "invoice_booking" } & Pick<
            InvoiceBooking,
            "deleted_from_invoice" | "id"
          > & {
              readonly booking_version?: Maybe<
                { readonly __typename?: "booking_revision" } & Pick<
                  BookingRevision,
                  | "id"
                  | "revision"
                  | "revision_ts"
                  | "end_ts"
                  | "start_ts"
                  | "status"
                  | "guest_first_name"
                  | "guest_last_name"
                  | "revenue_cents"
                  | "named_fees"
                > & {
                    readonly realty_version?: Maybe<
                      { readonly __typename?: "realty_revision" } & Pick<
                        RealtyRevision,
                        | "address"
                        | "name"
                        | "time_zone_id"
                        | "id"
                        | "revision"
                        | "cleaningFeeCents"
                        | "archived"
                      >
                    >
                    readonly hostfully_booking_lead_version?: Maybe<
                      { readonly __typename?: "hostfully_booking_lead_revision" } & Pick<
                        HostfullyBookingLeadRevision,
                        "hostfully_id" | "revision"
                      > & {
                          status: HostfullyBookingLeadRevision["blob"]
                          firstName: HostfullyBookingLeadRevision["blob"]
                          lastName: HostfullyBookingLeadRevision["blob"]
                        }
                    >
                    readonly hostfully_booking_order_version?: Maybe<
                      { readonly __typename?: "hostfully_booking_order_revision" } & Pick<
                        HostfullyBookingOrderRevision,
                        "hostfully_lead_id" | "revision" | "blob"
                      >
                    >
                  }
              >
              readonly booking_valuation_version?: Maybe<
                { readonly __typename?: "booking_valuation_revision" } & Pick<
                  BookingValuationRevision,
                  | "field_names"
                  | "id"
                  | "revision"
                  | "named_fee_formulas"
                  | "net_income_formula"
                  | "is_default"
                  | "isPlaceholder"
                >
              >
            }
        >
        readonly invoice_valuation_version?: Maybe<
          { readonly __typename?: "invoice_valuation_revision" } & Pick<
            InvoiceValuationRevision,
            "id" | "revision" | "formula" | "isDefault"
          >
        >
        readonly invoice_emails: ReadonlyArray<
          { readonly __typename?: "invoice_email" } & Pick<
            InvoiceEmail,
            | "id"
            | "when_requested"
            | "when_acked"
            | "when_failed"
            | "when_succeeded"
            | "rejection_remark"
            | "error_remark"
            | "invoice_revision"
          >
        >
        readonly default_booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "field_names"
            | "id"
            | "revision"
            | "is_default"
            | "named_fee_formulas"
            | "net_income_formula"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type StreamInvoiceSubscriptionVariables = Exact<{
  username: Scalars["String"]
  id: Scalars["uuid"]
}>

export type StreamInvoiceSubscription = { readonly __typename?: "subscription_root" } & {
  readonly invoice: ReadonlyArray<
    { readonly __typename?: "invoice" } & Pick<
      Invoice,
      "name" | "archived" | "deleted" | "id" | "date"
    > & {
        readonly invoice_revisions_aggregate: {
          readonly __typename?: "invoice_revision_aggregate"
        } & {
          readonly aggregate?: Maybe<
            { readonly __typename?: "invoice_revision_aggregate_fields" } & {
              readonly max?: Maybe<
                { readonly __typename?: "invoice_revision_max_fields" } & Pick<
                  InvoiceRevisionMaxFields,
                  "revision"
                >
              >
            }
          >
        }
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "email"
            | "first_name"
            | "last_name"
            | "mailing_address"
            | "phone_number"
            | "management_rate"
            | "id"
            | "revision"
          > & {
              readonly kooptian?: Maybe<
                { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
              >
            }
        >
        readonly invoice_activities: ReadonlyArray<
          { readonly __typename?: "invoice_activity" } & Pick<
            InvoiceActivity,
            "id" | "deleted_from_invoice" | "happened_ts"
          > & {
              readonly realty_version?: Maybe<
                { readonly __typename?: "realty_revision" } & Pick<
                  RealtyRevision,
                  | "address"
                  | "name"
                  | "time_zone_id"
                  | "id"
                  | "revision"
                  | "cleaningFeeCents"
                  | "archived"
                >
              >
              readonly activity: { readonly __typename?: "activity" } & Pick<
                Activity,
                "name" | "cost_cents" | "details" | "id"
              >
            }
        >
        readonly invoice_bookings: ReadonlyArray<
          { readonly __typename?: "invoice_booking" } & Pick<
            InvoiceBooking,
            "deleted_from_invoice" | "id"
          > & {
              readonly booking_version?: Maybe<
                { readonly __typename?: "booking_revision" } & Pick<
                  BookingRevision,
                  | "id"
                  | "revision"
                  | "revision_ts"
                  | "end_ts"
                  | "start_ts"
                  | "status"
                  | "guest_first_name"
                  | "guest_last_name"
                  | "revenue_cents"
                  | "named_fees"
                > & {
                    readonly realty_version?: Maybe<
                      { readonly __typename?: "realty_revision" } & Pick<
                        RealtyRevision,
                        | "address"
                        | "name"
                        | "time_zone_id"
                        | "id"
                        | "revision"
                        | "cleaningFeeCents"
                        | "archived"
                      >
                    >
                    readonly hostfully_booking_lead_version?: Maybe<
                      { readonly __typename?: "hostfully_booking_lead_revision" } & Pick<
                        HostfullyBookingLeadRevision,
                        "hostfully_id" | "revision"
                      > & {
                          status: HostfullyBookingLeadRevision["blob"]
                          firstName: HostfullyBookingLeadRevision["blob"]
                          lastName: HostfullyBookingLeadRevision["blob"]
                        }
                    >
                    readonly hostfully_booking_order_version?: Maybe<
                      { readonly __typename?: "hostfully_booking_order_revision" } & Pick<
                        HostfullyBookingOrderRevision,
                        "hostfully_lead_id" | "revision" | "blob"
                      >
                    >
                  }
              >
              readonly booking_valuation_version?: Maybe<
                { readonly __typename?: "booking_valuation_revision" } & Pick<
                  BookingValuationRevision,
                  | "field_names"
                  | "id"
                  | "revision"
                  | "named_fee_formulas"
                  | "net_income_formula"
                  | "is_default"
                  | "isPlaceholder"
                >
              >
            }
        >
        readonly invoice_valuation_version?: Maybe<
          { readonly __typename?: "invoice_valuation_revision" } & Pick<
            InvoiceValuationRevision,
            "id" | "revision" | "formula" | "isDefault"
          >
        >
        readonly invoice_emails: ReadonlyArray<
          { readonly __typename?: "invoice_email" } & Pick<
            InvoiceEmail,
            | "id"
            | "when_requested"
            | "when_acked"
            | "when_failed"
            | "when_succeeded"
            | "rejection_remark"
            | "error_remark"
            | "invoice_revision"
          >
        >
        readonly default_booking_valuation_version?: Maybe<
          { readonly __typename?: "booking_valuation_revision" } & Pick<
            BookingValuationRevision,
            | "field_names"
            | "id"
            | "revision"
            | "is_default"
            | "named_fee_formulas"
            | "net_income_formula"
            | "isPlaceholder"
          >
        >
      }
  >
}

export type CreateInvoiceMutationVariables = Exact<{
  clientId: Scalars["uuid"]
  name: Scalars["String"]
  invoice_valuation_id: Scalars["uuid"]
  default_booking_valuation_id: Scalars["uuid"]
  bookings: ReadonlyArray<InvoiceBookingInsertInput>
}>

export type CreateInvoiceMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_invoice?: Maybe<
    { readonly __typename?: "invoice_mutation_response" } & {
      readonly returning: ReadonlyArray<
        { readonly __typename?: "invoice" } & Pick<
          Invoice,
          "name" | "archived" | "deleted" | "id" | "date"
        > & {
            readonly invoice_revisions_aggregate: {
              readonly __typename?: "invoice_revision_aggregate"
            } & {
              readonly aggregate?: Maybe<
                { readonly __typename?: "invoice_revision_aggregate_fields" } & {
                  readonly max?: Maybe<
                    { readonly __typename?: "invoice_revision_max_fields" } & Pick<
                      InvoiceRevisionMaxFields,
                      "revision"
                    >
                  >
                }
              >
            }
            readonly client_version?: Maybe<
              { readonly __typename?: "client_revision" } & Pick<
                ClientRevision,
                | "email"
                | "first_name"
                | "last_name"
                | "mailing_address"
                | "phone_number"
                | "management_rate"
                | "id"
                | "revision"
              > & {
                  readonly kooptian?: Maybe<
                    { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
                  >
                }
            >
            readonly invoice_activities: ReadonlyArray<
              { readonly __typename?: "invoice_activity" } & Pick<
                InvoiceActivity,
                "id" | "deleted_from_invoice" | "happened_ts"
              > & {
                  readonly realty_version?: Maybe<
                    { readonly __typename?: "realty_revision" } & Pick<
                      RealtyRevision,
                      | "address"
                      | "name"
                      | "time_zone_id"
                      | "id"
                      | "revision"
                      | "cleaningFeeCents"
                      | "archived"
                    >
                  >
                  readonly activity: { readonly __typename?: "activity" } & Pick<
                    Activity,
                    "name" | "cost_cents" | "details" | "id"
                  >
                }
            >
            readonly invoice_bookings: ReadonlyArray<
              { readonly __typename?: "invoice_booking" } & Pick<
                InvoiceBooking,
                "deleted_from_invoice" | "id"
              > & {
                  readonly booking_version?: Maybe<
                    { readonly __typename?: "booking_revision" } & Pick<
                      BookingRevision,
                      | "id"
                      | "revision"
                      | "revision_ts"
                      | "end_ts"
                      | "start_ts"
                      | "status"
                      | "guest_first_name"
                      | "guest_last_name"
                      | "revenue_cents"
                      | "named_fees"
                    > & {
                        readonly realty_version?: Maybe<
                          { readonly __typename?: "realty_revision" } & Pick<
                            RealtyRevision,
                            | "address"
                            | "name"
                            | "time_zone_id"
                            | "id"
                            | "revision"
                            | "cleaningFeeCents"
                            | "archived"
                          >
                        >
                        readonly hostfully_booking_lead_version?: Maybe<
                          { readonly __typename?: "hostfully_booking_lead_revision" } & Pick<
                            HostfullyBookingLeadRevision,
                            "hostfully_id" | "revision"
                          > & {
                              status: HostfullyBookingLeadRevision["blob"]
                              firstName: HostfullyBookingLeadRevision["blob"]
                              lastName: HostfullyBookingLeadRevision["blob"]
                            }
                        >
                        readonly hostfully_booking_order_version?: Maybe<
                          { readonly __typename?: "hostfully_booking_order_revision" } & Pick<
                            HostfullyBookingOrderRevision,
                            "hostfully_lead_id" | "revision" | "blob"
                          >
                        >
                      }
                  >
                  readonly booking_valuation_version?: Maybe<
                    { readonly __typename?: "booking_valuation_revision" } & Pick<
                      BookingValuationRevision,
                      | "field_names"
                      | "id"
                      | "revision"
                      | "named_fee_formulas"
                      | "net_income_formula"
                      | "is_default"
                      | "isPlaceholder"
                    >
                  >
                }
            >
            readonly invoice_valuation_version?: Maybe<
              { readonly __typename?: "invoice_valuation_revision" } & Pick<
                InvoiceValuationRevision,
                "id" | "revision" | "formula" | "isDefault"
              >
            >
            readonly invoice_emails: ReadonlyArray<
              { readonly __typename?: "invoice_email" } & Pick<
                InvoiceEmail,
                | "id"
                | "when_requested"
                | "when_acked"
                | "when_failed"
                | "when_succeeded"
                | "rejection_remark"
                | "error_remark"
                | "invoice_revision"
              >
            >
            readonly default_booking_valuation_version?: Maybe<
              { readonly __typename?: "booking_valuation_revision" } & Pick<
                BookingValuationRevision,
                | "field_names"
                | "id"
                | "revision"
                | "is_default"
                | "named_fee_formulas"
                | "net_income_formula"
                | "isPlaceholder"
              >
            >
          }
      >
    }
  >
}

export type UpdateInvoiceFieldsMutationVariables = Exact<{
  invoiceDeleted?: Maybe<Scalars["Boolean"]>
  invoiceName?: Maybe<Scalars["String"]>
  invoiceArchived?: Maybe<Scalars["Boolean"]>
  invoiceId: Scalars["uuid"]
  invoiceValuationId: Scalars["uuid"]
}>

export type UpdateInvoiceFieldsMutation = { readonly __typename?: "mutation_root" } & {
  readonly update_invoice?: Maybe<
    { readonly __typename?: "invoice_mutation_response" } & Pick<
      InvoiceMutationResponse,
      "affected_rows"
    >
  >
}

export type UpdateInvoiceMutationVariables = Exact<{
  bookings: ReadonlyArray<InvoiceBookingInsertInput>
  activities: ReadonlyArray<InvoiceActivityInsertInput>
  invoiceDeleted?: Maybe<Scalars["Boolean"]>
  invoiceName?: Maybe<Scalars["String"]>
  invoiceArchived?: Maybe<Scalars["Boolean"]>
  invoiceId: Scalars["uuid"]
  invoiceValuationId: Scalars["uuid"]
}>

export type UpdateInvoiceMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_invoice_booking?: Maybe<
    { readonly __typename?: "invoice_booking_mutation_response" } & Pick<
      InvoiceBookingMutationResponse,
      "affected_rows"
    >
  >
  readonly insert_invoice_activity?: Maybe<
    { readonly __typename?: "invoice_activity_mutation_response" } & Pick<
      InvoiceActivityMutationResponse,
      "affected_rows"
    >
  >
  readonly update_invoice?: Maybe<
    { readonly __typename?: "invoice_mutation_response" } & Pick<
      InvoiceMutationResponse,
      "affected_rows"
    >
  >
}

export type CreateInvoiceBatchMutationVariables = Exact<{
  invoices: ReadonlyArray<InvoiceInsertInput>
}>

export type CreateInvoiceBatchMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_invoice?: Maybe<
    { readonly __typename?: "invoice_mutation_response" } & Pick<
      InvoiceMutationResponse,
      "affected_rows"
    >
  >
}

export type InitInvoiceValuationsQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitInvoiceValuationsQuery = { readonly __typename?: "query_root" } & {
  readonly invoice_valuation: ReadonlyArray<
    { readonly __typename?: "invoice_valuation" } & Pick<
      InvoiceValuation,
      "id" | "formula" | "isDefault"
    >
  >
}

export type StreamInvoiceValuationsSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamInvoiceValuationsSubscription = { readonly __typename?: "subscription_root" } & {
  readonly invoice_valuation: ReadonlyArray<
    { readonly __typename?: "invoice_valuation" } & Pick<
      InvoiceValuation,
      "id" | "formula" | "isDefault"
    >
  >
}

export type InsertInvoiceValuationMutationVariables = Exact<{
  kooptianId: Scalars["uuid"]
  id: Scalars["uuid"]
  isDefault: Scalars["Boolean"]
  formula: Scalars["jsonb"]
}>

export type InsertInvoiceValuationMutation = { readonly __typename?: "mutation_root" } & {
  readonly insert_invoice_valuation_one?: Maybe<
    { readonly __typename?: "invoice_valuation" } & Pick<InvoiceValuation, "id">
  >
}

export type InitPrefsQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitPrefsQuery = { readonly __typename?: "query_root" } & {
  readonly kooptian: ReadonlyArray<{ readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">>
}

export type StreamPrefsSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamPrefsSubscription = { readonly __typename?: "subscription_root" } & {
  readonly kooptian: ReadonlyArray<{ readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">>
}

export type UpdatePrefsMutationVariables = Exact<{
  username: Scalars["String"]
  value: Scalars["jsonb"]
}>

export type UpdatePrefsMutation = { readonly __typename?: "mutation_root" } & {
  readonly update_kooptian?: Maybe<
    { readonly __typename?: "kooptian_mutation_response" } & {
      readonly returning: ReadonlyArray<
        { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
      >
    }
  >
}

export type CreatePrefsIfAbsentMutationVariables = Exact<{
  username: Scalars["String"]
  value: Scalars["jsonb"]
}>

export type CreatePrefsIfAbsentMutation = { readonly __typename?: "mutation_root" } & {
  readonly update_kooptian?: Maybe<
    { readonly __typename?: "kooptian_mutation_response" } & {
      readonly returning: ReadonlyArray<
        { readonly __typename?: "kooptian" } & Pick<Kooptian, "prefs">
      >
    }
  >
}

export type InitRealtiesQueryVariables = Exact<{
  username: Scalars["String"]
  where?: Maybe<RealtyBoolExp>
}>

export type InitRealtiesQuery = { readonly __typename?: "query_root" } & {
  readonly realty: ReadonlyArray<
    { readonly __typename?: "realty" } & Pick<
      Realty,
      "id" | "address" | "name" | "time_zone_id" | "archived" | "cleaningFeeCents"
    > & {
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "id"
            | "revision"
            | "email"
            | "first_name"
            | "last_name"
            | "phone_number"
            | "management_rate"
          >
        >
        readonly bookings: ReadonlyArray<
          { readonly __typename?: "booking" } & Pick<
            Booking,
            | "id"
            | "start_ts"
            | "end_ts"
            | "status"
            | "guest_first_name"
            | "guest_last_name"
            | "revenue_cents"
            | "named_fees"
          >
        >
      }
  >
}

export type StreamRealtiesSubscriptionVariables = Exact<{
  username: Scalars["String"]
  where?: Maybe<RealtyBoolExp>
}>

export type StreamRealtiesSubscription = { readonly __typename?: "subscription_root" } & {
  readonly realty: ReadonlyArray<
    { readonly __typename?: "realty" } & Pick<
      Realty,
      "id" | "address" | "name" | "time_zone_id" | "archived" | "cleaningFeeCents"
    > & {
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "id"
            | "revision"
            | "email"
            | "first_name"
            | "last_name"
            | "phone_number"
            | "management_rate"
          >
        >
        readonly bookings: ReadonlyArray<
          { readonly __typename?: "booking" } & Pick<
            Booking,
            | "id"
            | "start_ts"
            | "end_ts"
            | "status"
            | "guest_first_name"
            | "guest_last_name"
            | "revenue_cents"
            | "named_fees"
          >
        >
      }
  >
}

export type InitRealtyClientCheckQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitRealtyClientCheckQuery = { readonly __typename?: "query_root" } & {
  readonly realty: ReadonlyArray<{ readonly __typename?: "realty" } & Pick<Realty, "client_id">>
}

export type StreamRealtyClientCheckSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamRealtyClientCheckSubscription = { readonly __typename?: "subscription_root" } & {
  readonly realty: ReadonlyArray<{ readonly __typename?: "realty" } & Pick<Realty, "client_id">>
}

export type InitRealtiesOfClientQueryVariables = Exact<{
  username: Scalars["String"]
  clientId: Scalars["uuid"]
}>

export type InitRealtiesOfClientQuery = { readonly __typename?: "query_root" } & {
  readonly realty: ReadonlyArray<
    { readonly __typename?: "realty" } & Pick<
      Realty,
      "id" | "address" | "name" | "time_zone_id" | "archived" | "cleaningFeeCents"
    > & {
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "id"
            | "revision"
            | "email"
            | "first_name"
            | "last_name"
            | "phone_number"
            | "management_rate"
          >
        >
        readonly bookings: ReadonlyArray<
          { readonly __typename?: "booking" } & Pick<
            Booking,
            | "id"
            | "start_ts"
            | "end_ts"
            | "status"
            | "guest_first_name"
            | "guest_last_name"
            | "revenue_cents"
            | "named_fees"
          > & {
              readonly hostfully_booking_lead_version?: Maybe<
                { readonly __typename?: "hostfully_booking_lead_revision" } & Pick<
                  HostfullyBookingLeadRevision,
                  "hostfully_id" | "revision" | "status" | "guest_first_name" | "guest_last_name"
                >
              >
              readonly hostfully_booking_order_version?: Maybe<
                { readonly __typename?: "hostfully_booking_order_revision" } & Pick<
                  HostfullyBookingOrderRevision,
                  "hostfully_lead_id" | "revision"
                >
              >
            }
        >
      }
  >
}

export type StreamRealtiesOfClientSubscriptionVariables = Exact<{
  username: Scalars["String"]
  clientId: Scalars["uuid"]
}>

export type StreamRealtiesOfClientSubscription = { readonly __typename?: "subscription_root" } & {
  readonly realty: ReadonlyArray<
    { readonly __typename?: "realty" } & Pick<
      Realty,
      "id" | "address" | "name" | "time_zone_id" | "archived" | "cleaningFeeCents"
    > & {
        readonly client_version?: Maybe<
          { readonly __typename?: "client_revision" } & Pick<
            ClientRevision,
            | "id"
            | "revision"
            | "email"
            | "first_name"
            | "last_name"
            | "phone_number"
            | "management_rate"
          >
        >
        readonly bookings: ReadonlyArray<
          { readonly __typename?: "booking" } & Pick<
            Booking,
            | "id"
            | "start_ts"
            | "end_ts"
            | "status"
            | "guest_first_name"
            | "guest_last_name"
            | "revenue_cents"
            | "named_fees"
          > & {
              readonly hostfully_booking_lead_version?: Maybe<
                { readonly __typename?: "hostfully_booking_lead_revision" } & Pick<
                  HostfullyBookingLeadRevision,
                  "hostfully_id" | "revision" | "status" | "guest_first_name" | "guest_last_name"
                >
              >
              readonly hostfully_booking_order_version?: Maybe<
                { readonly __typename?: "hostfully_booking_order_revision" } & Pick<
                  HostfullyBookingOrderRevision,
                  "hostfully_lead_id" | "revision"
                >
              >
            }
        >
      }
  >
}

export type InitImportEverSucceededQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitImportEverSucceededQuery = { readonly __typename?: "query_root" } & {
  readonly import_request: ReadonlyArray<
    { readonly __typename?: "import_request" } & Pick<ImportRequest, "ever_succeeded">
  >
}

export type StreamImportEverSucceededSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamImportEverSucceededSubscription = {
  readonly __typename?: "subscription_root"
} & {
  readonly import_request: ReadonlyArray<
    { readonly __typename?: "import_request" } & Pick<ImportRequest, "ever_succeeded">
  >
}

export type InitLandingImportStateQueryVariables = Exact<{
  username: Scalars["String"]
}>

export type InitLandingImportStateQuery = { readonly __typename?: "query_root" } & {
  readonly import_request: ReadonlyArray<
    { readonly __typename?: "import_request" } & Pick<
      ImportRequest,
      "id" | "ever_succeeded" | "most_recent_terminated"
    >
  >
}

export type StreamLandingImportStateSubscriptionVariables = Exact<{
  username: Scalars["String"]
}>

export type StreamLandingImportStateSubscription = { readonly __typename?: "subscription_root" } & {
  readonly import_request: ReadonlyArray<
    { readonly __typename?: "import_request" } & Pick<
      ImportRequest,
      "id" | "ever_succeeded" | "most_recent_terminated"
    >
  >
}

export const InsertKooptianAlertDocument = gql`
  mutation InsertKooptianAlert($alert: kooptian_event_insert_input!) {
    insert_kooptian_event_one(object: $alert) {
      id
    }
  }
`
export type InsertKooptianAlertMutationFn = Apollo.MutationFunction<
  InsertKooptianAlertMutation,
  InsertKooptianAlertMutationVariables
>

/**
 * __useInsertKooptianAlertMutation__
 *
 * To run a mutation, you first call `useInsertKooptianAlertMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useInsertKooptianAlertMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [insertKooptianAlertMutation, { data, loading, error }] = useInsertKooptianAlertMutation({
 *   variables: {
 *      alert: // value for 'alert'
 *   },
 * });
 */
export function useInsertKooptianAlertMutation(
  baseOptions?: Apollo.MutationHookOptions<
    InsertKooptianAlertMutation,
    InsertKooptianAlertMutationVariables
  >
) {
  return Apollo.useMutation<InsertKooptianAlertMutation, InsertKooptianAlertMutationVariables>(
    InsertKooptianAlertDocument,
    baseOptions
  )
}
export type InsertKooptianAlertMutationHookResult = ReturnType<
  typeof useInsertKooptianAlertMutation
>
export type InsertKooptianAlertMutationResult = Apollo.MutationResult<InsertKooptianAlertMutation>
export type InsertKooptianAlertMutationOptions = Apollo.BaseMutationOptions<
  InsertKooptianAlertMutation,
  InsertKooptianAlertMutationVariables
>
export const InsertOrGetKooptianDocument = gql`
  mutation InsertOrGetKooptian($username: String!, $prefs: jsonb!) {
    insert_kooptian(
      objects: { username: $username, prefs: $prefs }
      on_conflict: { constraint: kooptian_username_key, update_columns: [username] }
    ) {
      returning {
        id
      }
    }
  }
`
export type InsertOrGetKooptianMutationFn = Apollo.MutationFunction<
  InsertOrGetKooptianMutation,
  InsertOrGetKooptianMutationVariables
>

/**
 * __useInsertOrGetKooptianMutation__
 *
 * To run a mutation, you first call `useInsertOrGetKooptianMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useInsertOrGetKooptianMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [insertOrGetKooptianMutation, { data, loading, error }] = useInsertOrGetKooptianMutation({
 *   variables: {
 *      username: // value for 'username'
 *      prefs: // value for 'prefs'
 *   },
 * });
 */
export function useInsertOrGetKooptianMutation(
  baseOptions?: Apollo.MutationHookOptions<
    InsertOrGetKooptianMutation,
    InsertOrGetKooptianMutationVariables
  >
) {
  return Apollo.useMutation<InsertOrGetKooptianMutation, InsertOrGetKooptianMutationVariables>(
    InsertOrGetKooptianDocument,
    baseOptions
  )
}
export type InsertOrGetKooptianMutationHookResult = ReturnType<
  typeof useInsertOrGetKooptianMutation
>
export type InsertOrGetKooptianMutationResult = Apollo.MutationResult<InsertOrGetKooptianMutation>
export type InsertOrGetKooptianMutationOptions = Apollo.BaseMutationOptions<
  InsertOrGetKooptianMutation,
  InsertOrGetKooptianMutationVariables
>
export const InitActivitiesDocument = gql`
  query InitActivities($username: String!) {
    activity(where: { kooptian: { username: { _eq: $username } } }) {
      cost_cents
      details
      name
      id
    }
  }
`

/**
 * __useInitActivitiesQuery__
 *
 * To run a query within a React component, call `useInitActivitiesQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitActivitiesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitActivitiesQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitActivitiesQuery(
  baseOptions?: Apollo.QueryHookOptions<InitActivitiesQuery, InitActivitiesQueryVariables>
) {
  return Apollo.useQuery<InitActivitiesQuery, InitActivitiesQueryVariables>(
    InitActivitiesDocument,
    baseOptions
  )
}
export function useInitActivitiesLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitActivitiesQuery, InitActivitiesQueryVariables>
) {
  return Apollo.useLazyQuery<InitActivitiesQuery, InitActivitiesQueryVariables>(
    InitActivitiesDocument,
    baseOptions
  )
}
export type InitActivitiesQueryHookResult = ReturnType<typeof useInitActivitiesQuery>
export type InitActivitiesLazyQueryHookResult = ReturnType<typeof useInitActivitiesLazyQuery>
export type InitActivitiesQueryResult = Apollo.QueryResult<
  InitActivitiesQuery,
  InitActivitiesQueryVariables
>
export const StreamActivitiesDocument = gql`
  subscription StreamActivities($username: String!) {
    activity(where: { kooptian: { username: { _eq: $username } } }) {
      cost_cents
      details
      name
      id
    }
  }
`

/**
 * __useStreamActivitiesSubscription__
 *
 * To run a query within a React component, call `useStreamActivitiesSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamActivitiesSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamActivitiesSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamActivitiesSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamActivitiesSubscription,
    StreamActivitiesSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamActivitiesSubscription,
    StreamActivitiesSubscriptionVariables
  >(StreamActivitiesDocument, baseOptions)
}
export type StreamActivitiesSubscriptionHookResult = ReturnType<
  typeof useStreamActivitiesSubscription
>
export type StreamActivitiesSubscriptionResult = Apollo.SubscriptionResult<
  StreamActivitiesSubscription
>
export const CreateActivityDocument = gql`
  mutation CreateActivity($value: activity_insert_input!) {
    insert_activity_one(object: $value) {
      kooptian_id
      cost_cents
      details
      name
    }
  }
`
export type CreateActivityMutationFn = Apollo.MutationFunction<
  CreateActivityMutation,
  CreateActivityMutationVariables
>

/**
 * __useCreateActivityMutation__
 *
 * To run a mutation, you first call `useCreateActivityMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateActivityMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createActivityMutation, { data, loading, error }] = useCreateActivityMutation({
 *   variables: {
 *      value: // value for 'value'
 *   },
 * });
 */
export function useCreateActivityMutation(
  baseOptions?: Apollo.MutationHookOptions<CreateActivityMutation, CreateActivityMutationVariables>
) {
  return Apollo.useMutation<CreateActivityMutation, CreateActivityMutationVariables>(
    CreateActivityDocument,
    baseOptions
  )
}
export type CreateActivityMutationHookResult = ReturnType<typeof useCreateActivityMutation>
export type CreateActivityMutationResult = Apollo.MutationResult<CreateActivityMutation>
export type CreateActivityMutationOptions = Apollo.BaseMutationOptions<
  CreateActivityMutation,
  CreateActivityMutationVariables
>
export const InitFreshBookingsDocument = gql`
  query InitFreshBookings($username: String!) {
    booking(
      where: {
        realty_version: { kooptian: { username: { _eq: $username } } }
        _and: [{ status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] } }]
      }
    ) {
      id
      start_ts
      end_ts
      status
      guest_first_name
      guest_last_name
      revenue_cents
      named_fees
      realty_version {
        id
        revision
        address
        name
        time_zone_id
        archived
        cleaningFeeCents
        client {
          id
          revision
          email
          first_name
          last_name
          phone_number
          management_rate
        }
      }
    }
  }
`

/**
 * __useInitFreshBookingsQuery__
 *
 * To run a query within a React component, call `useInitFreshBookingsQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitFreshBookingsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitFreshBookingsQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitFreshBookingsQuery(
  baseOptions?: Apollo.QueryHookOptions<InitFreshBookingsQuery, InitFreshBookingsQueryVariables>
) {
  return Apollo.useQuery<InitFreshBookingsQuery, InitFreshBookingsQueryVariables>(
    InitFreshBookingsDocument,
    baseOptions
  )
}
export function useInitFreshBookingsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitFreshBookingsQuery, InitFreshBookingsQueryVariables>
) {
  return Apollo.useLazyQuery<InitFreshBookingsQuery, InitFreshBookingsQueryVariables>(
    InitFreshBookingsDocument,
    baseOptions
  )
}
export type InitFreshBookingsQueryHookResult = ReturnType<typeof useInitFreshBookingsQuery>
export type InitFreshBookingsLazyQueryHookResult = ReturnType<typeof useInitFreshBookingsLazyQuery>
export type InitFreshBookingsQueryResult = Apollo.QueryResult<
  InitFreshBookingsQuery,
  InitFreshBookingsQueryVariables
>
export const StreamFreshBookingsDocument = gql`
  subscription StreamFreshBookings($username: String!) {
    booking(
      where: {
        realty_version: { kooptian: { username: { _eq: $username } } }
        _and: [
          {
            hostfully_booking_lead_version: {
              status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
            }
          }
        ]
      }
    ) {
      id
      start_ts
      end_ts
      status
      guest_first_name
      guest_last_name
      revenue_cents
      named_fees
      realty_version {
        id
        revision
        address
        name
        time_zone_id
        archived
        cleaningFeeCents
        client {
          id
          revision
          email
          first_name
          last_name
          phone_number
          management_rate
        }
      }
    }
  }
`

/**
 * __useStreamFreshBookingsSubscription__
 *
 * To run a query within a React component, call `useStreamFreshBookingsSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamFreshBookingsSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamFreshBookingsSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamFreshBookingsSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamFreshBookingsSubscription,
    StreamFreshBookingsSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamFreshBookingsSubscription,
    StreamFreshBookingsSubscriptionVariables
  >(StreamFreshBookingsDocument, baseOptions)
}
export type StreamFreshBookingsSubscriptionHookResult = ReturnType<
  typeof useStreamFreshBookingsSubscription
>
export type StreamFreshBookingsSubscriptionResult = Apollo.SubscriptionResult<
  StreamFreshBookingsSubscription
>
export const InitBookingValuationsDocument = gql`
  query InitBookingValuations($username: String!) {
    booking_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
      named_fee_formulas
      net_income_formula
      is_default
      field_names
      isPlaceholder
    }
  }
`

/**
 * __useInitBookingValuationsQuery__
 *
 * To run a query within a React component, call `useInitBookingValuationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitBookingValuationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitBookingValuationsQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitBookingValuationsQuery(
  baseOptions?: Apollo.QueryHookOptions<
    InitBookingValuationsQuery,
    InitBookingValuationsQueryVariables
  >
) {
  return Apollo.useQuery<InitBookingValuationsQuery, InitBookingValuationsQueryVariables>(
    InitBookingValuationsDocument,
    baseOptions
  )
}
export function useInitBookingValuationsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    InitBookingValuationsQuery,
    InitBookingValuationsQueryVariables
  >
) {
  return Apollo.useLazyQuery<InitBookingValuationsQuery, InitBookingValuationsQueryVariables>(
    InitBookingValuationsDocument,
    baseOptions
  )
}
export type InitBookingValuationsQueryHookResult = ReturnType<typeof useInitBookingValuationsQuery>
export type InitBookingValuationsLazyQueryHookResult = ReturnType<
  typeof useInitBookingValuationsLazyQuery
>
export type InitBookingValuationsQueryResult = Apollo.QueryResult<
  InitBookingValuationsQuery,
  InitBookingValuationsQueryVariables
>
export const StreamBookingValuationsDocument = gql`
  subscription StreamBookingValuations($username: String!) {
    booking_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
      named_fee_formulas
      net_income_formula
      is_default
      field_names
      isPlaceholder
    }
  }
`

/**
 * __useStreamBookingValuationsSubscription__
 *
 * To run a query within a React component, call `useStreamBookingValuationsSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamBookingValuationsSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamBookingValuationsSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamBookingValuationsSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamBookingValuationsSubscription,
    StreamBookingValuationsSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamBookingValuationsSubscription,
    StreamBookingValuationsSubscriptionVariables
  >(StreamBookingValuationsDocument, baseOptions)
}
export type StreamBookingValuationsSubscriptionHookResult = ReturnType<
  typeof useStreamBookingValuationsSubscription
>
export type StreamBookingValuationsSubscriptionResult = Apollo.SubscriptionResult<
  StreamBookingValuationsSubscription
>
export const InsertBookingValuationDocument = gql`
  mutation InsertBookingValuation(
    $netIncomeFormula: jsonb!
    $namedFeeFormulas: jsonb!
    $kooptianId: uuid!
    $isDefault: Boolean!
    $isPlaceholder: Boolean!
  ) {
    insert_booking_valuation_one(
      object: {
        named_fee_formulas: $namedFeeFormulas
        net_income_formula: $netIncomeFormula
        is_default: $isDefault
        kooptian_id: $kooptianId
        field_names: "{''}"
        isPlaceholder: $isPlaceholder
      }
    ) {
      id
    }
  }
`
export type InsertBookingValuationMutationFn = Apollo.MutationFunction<
  InsertBookingValuationMutation,
  InsertBookingValuationMutationVariables
>

/**
 * __useInsertBookingValuationMutation__
 *
 * To run a mutation, you first call `useInsertBookingValuationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useInsertBookingValuationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [insertBookingValuationMutation, { data, loading, error }] = useInsertBookingValuationMutation({
 *   variables: {
 *      netIncomeFormula: // value for 'netIncomeFormula'
 *      namedFeeFormulas: // value for 'namedFeeFormulas'
 *      kooptianId: // value for 'kooptianId'
 *      isDefault: // value for 'isDefault'
 *      isPlaceholder: // value for 'isPlaceholder'
 *   },
 * });
 */
export function useInsertBookingValuationMutation(
  baseOptions?: Apollo.MutationHookOptions<
    InsertBookingValuationMutation,
    InsertBookingValuationMutationVariables
  >
) {
  return Apollo.useMutation<
    InsertBookingValuationMutation,
    InsertBookingValuationMutationVariables
  >(InsertBookingValuationDocument, baseOptions)
}
export type InsertBookingValuationMutationHookResult = ReturnType<
  typeof useInsertBookingValuationMutation
>
export type InsertBookingValuationMutationResult = Apollo.MutationResult<
  InsertBookingValuationMutation
>
export type InsertBookingValuationMutationOptions = Apollo.BaseMutationOptions<
  InsertBookingValuationMutation,
  InsertBookingValuationMutationVariables
>
export const UpdateBookingValuationDocument = gql`
  mutation UpdateBookingValuation(
    $netIncomeFormula: jsonb!
    $namedFeeFormulas: jsonb!
    $isDefault: Boolean!
    $id: uuid!
    $isPlaceholder: Boolean!
  ) {
    update_booking_valuation(
      _set: {
        named_fee_formulas: $namedFeeFormulas
        net_income_formula: $netIncomeFormula
        field_names: "{''}"
        isPlaceholder: $isPlaceholder
      }
      where: { id: { _eq: $id }, is_default: { _in: [false, true, $isDefault] } }
    ) {
      returning {
        named_fee_formulas
        net_income_formula
        id
        is_default
        isPlaceholder
      }
    }
  }
`
export type UpdateBookingValuationMutationFn = Apollo.MutationFunction<
  UpdateBookingValuationMutation,
  UpdateBookingValuationMutationVariables
>

/**
 * __useUpdateBookingValuationMutation__
 *
 * To run a mutation, you first call `useUpdateBookingValuationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateBookingValuationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateBookingValuationMutation, { data, loading, error }] = useUpdateBookingValuationMutation({
 *   variables: {
 *      netIncomeFormula: // value for 'netIncomeFormula'
 *      namedFeeFormulas: // value for 'namedFeeFormulas'
 *      isDefault: // value for 'isDefault'
 *      id: // value for 'id'
 *      isPlaceholder: // value for 'isPlaceholder'
 *   },
 * });
 */
export function useUpdateBookingValuationMutation(
  baseOptions?: Apollo.MutationHookOptions<
    UpdateBookingValuationMutation,
    UpdateBookingValuationMutationVariables
  >
) {
  return Apollo.useMutation<
    UpdateBookingValuationMutation,
    UpdateBookingValuationMutationVariables
  >(UpdateBookingValuationDocument, baseOptions)
}
export type UpdateBookingValuationMutationHookResult = ReturnType<
  typeof useUpdateBookingValuationMutation
>
export type UpdateBookingValuationMutationResult = Apollo.MutationResult<
  UpdateBookingValuationMutation
>
export type UpdateBookingValuationMutationOptions = Apollo.BaseMutationOptions<
  UpdateBookingValuationMutation,
  UpdateBookingValuationMutationVariables
>
export const InitClientsDocument = gql`
  query InitClients($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      email
      first_name
      id
      last_name
      phone_number
      prefs
      management_rate
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation_version {
        id
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

/**
 * __useInitClientsQuery__
 *
 * To run a query within a React component, call `useInitClientsQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitClientsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitClientsQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitClientsQuery(
  baseOptions?: Apollo.QueryHookOptions<InitClientsQuery, InitClientsQueryVariables>
) {
  return Apollo.useQuery<InitClientsQuery, InitClientsQueryVariables>(
    InitClientsDocument,
    baseOptions
  )
}
export function useInitClientsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitClientsQuery, InitClientsQueryVariables>
) {
  return Apollo.useLazyQuery<InitClientsQuery, InitClientsQueryVariables>(
    InitClientsDocument,
    baseOptions
  )
}
export type InitClientsQueryHookResult = ReturnType<typeof useInitClientsQuery>
export type InitClientsLazyQueryHookResult = ReturnType<typeof useInitClientsLazyQuery>
export type InitClientsQueryResult = Apollo.QueryResult<InitClientsQuery, InitClientsQueryVariables>
export const StreamClientsDocument = gql`
  subscription StreamClients($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      email
      first_name
      id
      last_name
      phone_number
      prefs
      management_rate
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation_version {
        id
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

/**
 * __useStreamClientsSubscription__
 *
 * To run a query within a React component, call `useStreamClientsSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamClientsSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamClientsSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamClientsSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamClientsSubscription,
    StreamClientsSubscriptionVariables
  >
) {
  return Apollo.useSubscription<StreamClientsSubscription, StreamClientsSubscriptionVariables>(
    StreamClientsDocument,
    baseOptions
  )
}
export type StreamClientsSubscriptionHookResult = ReturnType<typeof useStreamClientsSubscription>
export type StreamClientsSubscriptionResult = Apollo.SubscriptionResult<StreamClientsSubscription>
export const InitClientDocument = gql`
  query InitClient($username: String!, $id: uuid!) {
    client(where: { kooptian: { username: { _eq: $username } }, id: { _eq: $id } }) {
      email
      first_name
      id
      last_name
      phone_number
      prefs
      management_rate
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation_version {
        id
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

/**
 * __useInitClientQuery__
 *
 * To run a query within a React component, call `useInitClientQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitClientQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitClientQuery({
 *   variables: {
 *      username: // value for 'username'
 *      id: // value for 'id'
 *   },
 * });
 */
export function useInitClientQuery(
  baseOptions?: Apollo.QueryHookOptions<InitClientQuery, InitClientQueryVariables>
) {
  return Apollo.useQuery<InitClientQuery, InitClientQueryVariables>(InitClientDocument, baseOptions)
}
export function useInitClientLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitClientQuery, InitClientQueryVariables>
) {
  return Apollo.useLazyQuery<InitClientQuery, InitClientQueryVariables>(
    InitClientDocument,
    baseOptions
  )
}
export type InitClientQueryHookResult = ReturnType<typeof useInitClientQuery>
export type InitClientLazyQueryHookResult = ReturnType<typeof useInitClientLazyQuery>
export type InitClientQueryResult = Apollo.QueryResult<InitClientQuery, InitClientQueryVariables>
export const StreamClientDocument = gql`
  subscription StreamClient($username: String!, $id: uuid!) {
    client(where: { kooptian: { username: { _eq: $username } }, id: { _eq: $id } }) {
      email
      first_name
      id
      last_name
      phone_number
      prefs
      management_rate
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation_version {
        id
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

/**
 * __useStreamClientSubscription__
 *
 * To run a query within a React component, call `useStreamClientSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamClientSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamClientSubscription({
 *   variables: {
 *      username: // value for 'username'
 *      id: // value for 'id'
 *   },
 * });
 */
export function useStreamClientSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamClientSubscription,
    StreamClientSubscriptionVariables
  >
) {
  return Apollo.useSubscription<StreamClientSubscription, StreamClientSubscriptionVariables>(
    StreamClientDocument,
    baseOptions
  )
}
export type StreamClientSubscriptionHookResult = ReturnType<typeof useStreamClientSubscription>
export type StreamClientSubscriptionResult = Apollo.SubscriptionResult<StreamClientSubscription>
export const InitImportRefreshRequestDocument = gql`
  query InitImportRefreshRequest($username: String!) {
    import_refresh_request(where: { kooptian: { username: { _eq: $username } } }) {
      id
      did_succeed
      needs_resurrection
      rejection_remark
      deadline
      when_requested
      when_terminated
      when_acknowledged
      requested_by_ignite
    }
  }
`

/**
 * __useInitImportRefreshRequestQuery__
 *
 * To run a query within a React component, call `useInitImportRefreshRequestQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitImportRefreshRequestQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitImportRefreshRequestQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitImportRefreshRequestQuery(
  baseOptions?: Apollo.QueryHookOptions<
    InitImportRefreshRequestQuery,
    InitImportRefreshRequestQueryVariables
  >
) {
  return Apollo.useQuery<InitImportRefreshRequestQuery, InitImportRefreshRequestQueryVariables>(
    InitImportRefreshRequestDocument,
    baseOptions
  )
}
export function useInitImportRefreshRequestLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    InitImportRefreshRequestQuery,
    InitImportRefreshRequestQueryVariables
  >
) {
  return Apollo.useLazyQuery<InitImportRefreshRequestQuery, InitImportRefreshRequestQueryVariables>(
    InitImportRefreshRequestDocument,
    baseOptions
  )
}
export type InitImportRefreshRequestQueryHookResult = ReturnType<
  typeof useInitImportRefreshRequestQuery
>
export type InitImportRefreshRequestLazyQueryHookResult = ReturnType<
  typeof useInitImportRefreshRequestLazyQuery
>
export type InitImportRefreshRequestQueryResult = Apollo.QueryResult<
  InitImportRefreshRequestQuery,
  InitImportRefreshRequestQueryVariables
>
export const StreamImportRefreshRequestDocument = gql`
  subscription StreamImportRefreshRequest($username: String!) {
    import_refresh_request(where: { kooptian: { username: { _eq: $username } } }) {
      id
      did_succeed
      needs_resurrection
      rejection_remark
      deadline
      when_requested
      when_terminated
      when_acknowledged
      requested_by_ignite
    }
  }
`

/**
 * __useStreamImportRefreshRequestSubscription__
 *
 * To run a query within a React component, call `useStreamImportRefreshRequestSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamImportRefreshRequestSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamImportRefreshRequestSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamImportRefreshRequestSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamImportRefreshRequestSubscription,
    StreamImportRefreshRequestSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamImportRefreshRequestSubscription,
    StreamImportRefreshRequestSubscriptionVariables
  >(StreamImportRefreshRequestDocument, baseOptions)
}
export type StreamImportRefreshRequestSubscriptionHookResult = ReturnType<
  typeof useStreamImportRefreshRequestSubscription
>
export type StreamImportRefreshRequestSubscriptionResult = Apollo.SubscriptionResult<
  StreamImportRefreshRequestSubscription
>
export const StreamBookingCountDocument = gql`
  subscription StreamBookingCount($username: String!) {
    hostfully_booking_order_aggregate(
      where: { bookings: { realty_version: { kooptian: { username: { _eq: $username } } } } }
    ) {
      aggregate {
        count
      }
    }
  }
`

/**
 * __useStreamBookingCountSubscription__
 *
 * To run a query within a React component, call `useStreamBookingCountSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamBookingCountSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamBookingCountSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamBookingCountSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamBookingCountSubscription,
    StreamBookingCountSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamBookingCountSubscription,
    StreamBookingCountSubscriptionVariables
  >(StreamBookingCountDocument, baseOptions)
}
export type StreamBookingCountSubscriptionHookResult = ReturnType<
  typeof useStreamBookingCountSubscription
>
export type StreamBookingCountSubscriptionResult = Apollo.SubscriptionResult<
  StreamBookingCountSubscription
>
export const StreamImportStateHeavyDocument = gql`
  subscription StreamImportStateHeavy($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      import_requests(limit: 1, order_by: { created_ts: desc }) {
        created_ts
        id
        ever_succeeded
        most_recent_terminated
        most_recent_succeeded
        most_recent_summary
        vendor_import_state {
          blob
        }
      }
      booking_valuations {
        is_default
      }
    }
  }
`

/**
 * __useStreamImportStateHeavySubscription__
 *
 * To run a query within a React component, call `useStreamImportStateHeavySubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamImportStateHeavySubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamImportStateHeavySubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamImportStateHeavySubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamImportStateHeavySubscription,
    StreamImportStateHeavySubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamImportStateHeavySubscription,
    StreamImportStateHeavySubscriptionVariables
  >(StreamImportStateHeavyDocument, baseOptions)
}
export type StreamImportStateHeavySubscriptionHookResult = ReturnType<
  typeof useStreamImportStateHeavySubscription
>
export type StreamImportStateHeavySubscriptionResult = Apollo.SubscriptionResult<
  StreamImportStateHeavySubscription
>
export const InitImportStateDocument = gql`
  query InitImportState($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      import_requests(limit: 1, order_by: { created_ts: desc }) {
        created_ts
        id
        ever_succeeded
        most_recent_attempt_ts
        most_recent_terminated
        most_recent_succeeded
        most_recent_summary
      }
      booking_valuations {
        is_default
      }
    }
  }
`

/**
 * __useInitImportStateQuery__
 *
 * To run a query within a React component, call `useInitImportStateQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitImportStateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitImportStateQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitImportStateQuery(
  baseOptions?: Apollo.QueryHookOptions<InitImportStateQuery, InitImportStateQueryVariables>
) {
  return Apollo.useQuery<InitImportStateQuery, InitImportStateQueryVariables>(
    InitImportStateDocument,
    baseOptions
  )
}
export function useInitImportStateLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitImportStateQuery, InitImportStateQueryVariables>
) {
  return Apollo.useLazyQuery<InitImportStateQuery, InitImportStateQueryVariables>(
    InitImportStateDocument,
    baseOptions
  )
}
export type InitImportStateQueryHookResult = ReturnType<typeof useInitImportStateQuery>
export type InitImportStateLazyQueryHookResult = ReturnType<typeof useInitImportStateLazyQuery>
export type InitImportStateQueryResult = Apollo.QueryResult<
  InitImportStateQuery,
  InitImportStateQueryVariables
>
export const StreamImportStateDocument = gql`
  subscription StreamImportState($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      import_requests(limit: 1, order_by: { created_ts: desc }) {
        created_ts
        id
        ever_succeeded
        most_recent_attempt_ts
        most_recent_terminated
        most_recent_succeeded
        most_recent_summary
      }
      booking_valuations {
        is_default
      }
    }
  }
`

/**
 * __useStreamImportStateSubscription__
 *
 * To run a query within a React component, call `useStreamImportStateSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamImportStateSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamImportStateSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamImportStateSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamImportStateSubscription,
    StreamImportStateSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamImportStateSubscription,
    StreamImportStateSubscriptionVariables
  >(StreamImportStateDocument, baseOptions)
}
export type StreamImportStateSubscriptionHookResult = ReturnType<
  typeof useStreamImportStateSubscription
>
export type StreamImportStateSubscriptionResult = Apollo.SubscriptionResult<
  StreamImportStateSubscription
>
export const InsertImportRequestDocument = gql`
  mutation InsertImportRequest($vendorKey: String!, $kooptianId: uuid!, $id: uuid!) {
    insert_import_request(objects: { id: $id, vendor_key: $vendorKey, kooptian_id: $kooptianId }) {
      returning {
        id
      }
    }
    delete_import_refresh_request(where: { kooptian_id: { _eq: $kooptianId } }) {
      affected_rows
    }
    insert_import_refresh_request(objects: { vendor_key: $vendorKey, kooptian_id: $kooptianId }) {
      returning {
        id
      }
    }
  }
`
export type InsertImportRequestMutationFn = Apollo.MutationFunction<
  InsertImportRequestMutation,
  InsertImportRequestMutationVariables
>

/**
 * __useInsertImportRequestMutation__
 *
 * To run a mutation, you first call `useInsertImportRequestMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useInsertImportRequestMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [insertImportRequestMutation, { data, loading, error }] = useInsertImportRequestMutation({
 *   variables: {
 *      vendorKey: // value for 'vendorKey'
 *      kooptianId: // value for 'kooptianId'
 *      id: // value for 'id'
 *   },
 * });
 */
export function useInsertImportRequestMutation(
  baseOptions?: Apollo.MutationHookOptions<
    InsertImportRequestMutation,
    InsertImportRequestMutationVariables
  >
) {
  return Apollo.useMutation<InsertImportRequestMutation, InsertImportRequestMutationVariables>(
    InsertImportRequestDocument,
    baseOptions
  )
}
export type InsertImportRequestMutationHookResult = ReturnType<
  typeof useInsertImportRequestMutation
>
export type InsertImportRequestMutationResult = Apollo.MutationResult<InsertImportRequestMutation>
export type InsertImportRequestMutationOptions = Apollo.BaseMutationOptions<
  InsertImportRequestMutation,
  InsertImportRequestMutationVariables
>
export const InsertImportRefreshRequestDocument = gql`
  mutation InsertImportRefreshRequest($kooptianId: uuid!, $id: uuid!) {
    insert_import_refresh_request(
      objects: { id: $id, vendor: "hostfully", kooptian_id: $kooptianId }
    ) {
      returning {
        id
        did_succeed
        when_requested
        when_acknowledged
        when_terminated
        needs_resurrection
      }
    }
  }
`
export type InsertImportRefreshRequestMutationFn = Apollo.MutationFunction<
  InsertImportRefreshRequestMutation,
  InsertImportRefreshRequestMutationVariables
>

/**
 * __useInsertImportRefreshRequestMutation__
 *
 * To run a mutation, you first call `useInsertImportRefreshRequestMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useInsertImportRefreshRequestMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [insertImportRefreshRequestMutation, { data, loading, error }] = useInsertImportRefreshRequestMutation({
 *   variables: {
 *      kooptianId: // value for 'kooptianId'
 *      id: // value for 'id'
 *   },
 * });
 */
export function useInsertImportRefreshRequestMutation(
  baseOptions?: Apollo.MutationHookOptions<
    InsertImportRefreshRequestMutation,
    InsertImportRefreshRequestMutationVariables
  >
) {
  return Apollo.useMutation<
    InsertImportRefreshRequestMutation,
    InsertImportRefreshRequestMutationVariables
  >(InsertImportRefreshRequestDocument, baseOptions)
}
export type InsertImportRefreshRequestMutationHookResult = ReturnType<
  typeof useInsertImportRefreshRequestMutation
>
export type InsertImportRefreshRequestMutationResult = Apollo.MutationResult<
  InsertImportRefreshRequestMutation
>
export type InsertImportRefreshRequestMutationOptions = Apollo.BaseMutationOptions<
  InsertImportRefreshRequestMutation,
  InsertImportRefreshRequestMutationVariables
>
export const DeleteImportRefreshRequestDocument = gql`
  mutation DeleteImportRefreshRequest($id: uuid!) {
    delete_import_refresh_request(where: { id: { _eq: $id } }) {
      affected_rows
    }
  }
`
export type DeleteImportRefreshRequestMutationFn = Apollo.MutationFunction<
  DeleteImportRefreshRequestMutation,
  DeleteImportRefreshRequestMutationVariables
>

/**
 * __useDeleteImportRefreshRequestMutation__
 *
 * To run a mutation, you first call `useDeleteImportRefreshRequestMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteImportRefreshRequestMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteImportRefreshRequestMutation, { data, loading, error }] = useDeleteImportRefreshRequestMutation({
 *   variables: {
 *      id: // value for 'id'
 *   },
 * });
 */
export function useDeleteImportRefreshRequestMutation(
  baseOptions?: Apollo.MutationHookOptions<
    DeleteImportRefreshRequestMutation,
    DeleteImportRefreshRequestMutationVariables
  >
) {
  return Apollo.useMutation<
    DeleteImportRefreshRequestMutation,
    DeleteImportRefreshRequestMutationVariables
  >(DeleteImportRefreshRequestDocument, baseOptions)
}
export type DeleteImportRefreshRequestMutationHookResult = ReturnType<
  typeof useDeleteImportRefreshRequestMutation
>
export type DeleteImportRefreshRequestMutationResult = Apollo.MutationResult<
  DeleteImportRefreshRequestMutation
>
export type DeleteImportRefreshRequestMutationOptions = Apollo.BaseMutationOptions<
  DeleteImportRefreshRequestMutation,
  DeleteImportRefreshRequestMutationVariables
>
export const InsertInvoiceEmailDocument = gql`
  mutation InsertInvoiceEmail(
    $id: uuid!
    $batchId: uuid!
    $invoiceId: uuid!
    $invoiceRevision: Int!
    $pdfSpec: jsonb!
  ) {
    insert_invoice_email_one(
      object: {
        id: $id
        batch_id: $batchId
        invoice_id: $invoiceId
        invoice_revision: $invoiceRevision
        pdf_spec: $pdfSpec
      }
    ) {
      id
      when_requested
      when_acked
      when_failed
      when_succeeded
      rejection_remark
      error_remark
      invoice_revision
    }
  }
`
export type InsertInvoiceEmailMutationFn = Apollo.MutationFunction<
  InsertInvoiceEmailMutation,
  InsertInvoiceEmailMutationVariables
>

/**
 * __useInsertInvoiceEmailMutation__
 *
 * To run a mutation, you first call `useInsertInvoiceEmailMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useInsertInvoiceEmailMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [insertInvoiceEmailMutation, { data, loading, error }] = useInsertInvoiceEmailMutation({
 *   variables: {
 *      id: // value for 'id'
 *      batchId: // value for 'batchId'
 *      invoiceId: // value for 'invoiceId'
 *      invoiceRevision: // value for 'invoiceRevision'
 *      pdfSpec: // value for 'pdfSpec'
 *   },
 * });
 */
export function useInsertInvoiceEmailMutation(
  baseOptions?: Apollo.MutationHookOptions<
    InsertInvoiceEmailMutation,
    InsertInvoiceEmailMutationVariables
  >
) {
  return Apollo.useMutation<InsertInvoiceEmailMutation, InsertInvoiceEmailMutationVariables>(
    InsertInvoiceEmailDocument,
    baseOptions
  )
}
export type InsertInvoiceEmailMutationHookResult = ReturnType<typeof useInsertInvoiceEmailMutation>
export type InsertInvoiceEmailMutationResult = Apollo.MutationResult<InsertInvoiceEmailMutation>
export type InsertInvoiceEmailMutationOptions = Apollo.BaseMutationOptions<
  InsertInvoiceEmailMutation,
  InsertInvoiceEmailMutationVariables
>
export const InitInvoicesDocument = gql`
  query InitInvoices($username: String!) {
    invoice(where: { client_version: { kooptian: { username: { _eq: $username } } } }) {
      name
      archived
      deleted
      id
      date
      invoice_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      client_version {
        kooptian {
          prefs
        }
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_valuation_version {
        id
        revision
        formula
        isDefault
      }
      invoice_emails(order_by: { when_requested: desc }) {
        id
        when_requested
        when_acked
        when_failed
        when_succeeded
        rejection_remark
        error_remark
        invoice_revision
      }
      default_booking_valuation_version {
        field_names
        id
        revision
        is_default
        named_fee_formulas
        net_income_formula
        isPlaceholder
      }
    }
  }
`

/**
 * __useInitInvoicesQuery__
 *
 * To run a query within a React component, call `useInitInvoicesQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitInvoicesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitInvoicesQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitInvoicesQuery(
  baseOptions?: Apollo.QueryHookOptions<InitInvoicesQuery, InitInvoicesQueryVariables>
) {
  return Apollo.useQuery<InitInvoicesQuery, InitInvoicesQueryVariables>(
    InitInvoicesDocument,
    baseOptions
  )
}
export function useInitInvoicesLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitInvoicesQuery, InitInvoicesQueryVariables>
) {
  return Apollo.useLazyQuery<InitInvoicesQuery, InitInvoicesQueryVariables>(
    InitInvoicesDocument,
    baseOptions
  )
}
export type InitInvoicesQueryHookResult = ReturnType<typeof useInitInvoicesQuery>
export type InitInvoicesLazyQueryHookResult = ReturnType<typeof useInitInvoicesLazyQuery>
export type InitInvoicesQueryResult = Apollo.QueryResult<
  InitInvoicesQuery,
  InitInvoicesQueryVariables
>
export const StreamInvoicesDocument = gql`
  subscription StreamInvoices($username: String!) {
    invoice(where: { client_version: { kooptian: { username: { _eq: $username } } } }) {
      name
      archived
      deleted
      id
      date
      invoice_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      client_version {
        kooptian {
          prefs
        }
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_valuation_version {
        id
        revision
        formula
        isDefault
      }
      invoice_emails(order_by: { when_requested: desc }) {
        id
        when_requested
        when_acked
        when_failed
        when_succeeded
        rejection_remark
        error_remark
        invoice_revision
      }
      default_booking_valuation_version {
        field_names
        id
        revision
        is_default
        named_fee_formulas
        net_income_formula
        isPlaceholder
      }
    }
  }
`

/**
 * __useStreamInvoicesSubscription__
 *
 * To run a query within a React component, call `useStreamInvoicesSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamInvoicesSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamInvoicesSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamInvoicesSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamInvoicesSubscription,
    StreamInvoicesSubscriptionVariables
  >
) {
  return Apollo.useSubscription<StreamInvoicesSubscription, StreamInvoicesSubscriptionVariables>(
    StreamInvoicesDocument,
    baseOptions
  )
}
export type StreamInvoicesSubscriptionHookResult = ReturnType<typeof useStreamInvoicesSubscription>
export type StreamInvoicesSubscriptionResult = Apollo.SubscriptionResult<StreamInvoicesSubscription>
export const InitInvoicesHeavyDocument = gql`
  query InitInvoicesHeavy($username: String!) {
    invoice(where: { client_version: { kooptian: { username: { _eq: $username } } } }) {
      name
      archived
      deleted
      id
      date
      invoice_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      client_version {
        kooptian {
          prefs
        }
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_activities {
        id
        realty_version {
          address
          name
          time_zone_id
          id
          revision
          cleaningFeeCents
          archived
        }
        activity {
          name
          cost_cents
          details
          id
        }
        deleted_from_invoice
        happened_ts
      }
      invoice_bookings {
        deleted_from_invoice
        booking_version {
          id
          revision
          revision_ts
          end_ts
          start_ts
          status
          guest_first_name
          guest_last_name
          revenue_cents
          named_fees
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
          }
          hostfully_booking_order_version {
            hostfully_lead_id
            revision
            blob
          }
        }
        id
        booking_valuation_version {
          field_names
          id
          revision
          named_fee_formulas
          net_income_formula
          is_default
          isPlaceholder
        }
      }
      invoice_valuation_version {
        id
        revision
        formula
        isDefault
      }
      invoice_emails(order_by: { when_requested: desc }) {
        id
        when_requested
        when_acked
        when_failed
        when_succeeded
        rejection_remark
        error_remark
        invoice_revision
      }
      default_booking_valuation_version {
        field_names
        id
        revision
        is_default
        named_fee_formulas
        net_income_formula
        isPlaceholder
      }
    }
  }
`

/**
 * __useInitInvoicesHeavyQuery__
 *
 * To run a query within a React component, call `useInitInvoicesHeavyQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitInvoicesHeavyQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitInvoicesHeavyQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitInvoicesHeavyQuery(
  baseOptions?: Apollo.QueryHookOptions<InitInvoicesHeavyQuery, InitInvoicesHeavyQueryVariables>
) {
  return Apollo.useQuery<InitInvoicesHeavyQuery, InitInvoicesHeavyQueryVariables>(
    InitInvoicesHeavyDocument,
    baseOptions
  )
}
export function useInitInvoicesHeavyLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitInvoicesHeavyQuery, InitInvoicesHeavyQueryVariables>
) {
  return Apollo.useLazyQuery<InitInvoicesHeavyQuery, InitInvoicesHeavyQueryVariables>(
    InitInvoicesHeavyDocument,
    baseOptions
  )
}
export type InitInvoicesHeavyQueryHookResult = ReturnType<typeof useInitInvoicesHeavyQuery>
export type InitInvoicesHeavyLazyQueryHookResult = ReturnType<typeof useInitInvoicesHeavyLazyQuery>
export type InitInvoicesHeavyQueryResult = Apollo.QueryResult<
  InitInvoicesHeavyQuery,
  InitInvoicesHeavyQueryVariables
>
export const StreamInvoicesHeavyDocument = gql`
  subscription StreamInvoicesHeavy($username: String!) {
    invoice(where: { client_version: { kooptian: { username: { _eq: $username } } } }) {
      name
      archived
      deleted
      id
      date
      invoice_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      client_version {
        kooptian {
          prefs
        }
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_activities {
        id
        realty_version {
          address
          name
          time_zone_id
          id
          revision
          cleaningFeeCents
          archived
        }
        activity {
          name
          cost_cents
          details
          id
        }
        deleted_from_invoice
        happened_ts
      }
      invoice_bookings {
        deleted_from_invoice
        booking_version {
          id
          revision
          revision_ts
          end_ts
          start_ts
          status
          guest_first_name
          guest_last_name
          revenue_cents
          named_fees
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
          }
          hostfully_booking_order_version {
            hostfully_lead_id
            revision
            blob
          }
        }
        id
        booking_valuation_version {
          field_names
          id
          revision
          named_fee_formulas
          net_income_formula
          is_default
          isPlaceholder
        }
      }
      invoice_valuation_version {
        id
        revision
        formula
        isDefault
      }
      invoice_emails(order_by: { when_requested: desc }) {
        id
        when_requested
        when_acked
        when_failed
        when_succeeded
        rejection_remark
        error_remark
        invoice_revision
      }
      default_booking_valuation_version {
        field_names
        id
        revision
        is_default
        named_fee_formulas
        net_income_formula
        isPlaceholder
      }
    }
  }
`

/**
 * __useStreamInvoicesHeavySubscription__
 *
 * To run a query within a React component, call `useStreamInvoicesHeavySubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamInvoicesHeavySubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamInvoicesHeavySubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamInvoicesHeavySubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamInvoicesHeavySubscription,
    StreamInvoicesHeavySubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamInvoicesHeavySubscription,
    StreamInvoicesHeavySubscriptionVariables
  >(StreamInvoicesHeavyDocument, baseOptions)
}
export type StreamInvoicesHeavySubscriptionHookResult = ReturnType<
  typeof useStreamInvoicesHeavySubscription
>
export type StreamInvoicesHeavySubscriptionResult = Apollo.SubscriptionResult<
  StreamInvoicesHeavySubscription
>
export const GetInvoiceDocument = gql`
  query GetInvoice($username: String!, $id: uuid!) {
    invoice(
      where: { client_version: { kooptian: { username: { _eq: $username } } }, id: { _eq: $id } }
    ) {
      name
      archived
      deleted
      id
      date
      invoice_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      client_version {
        kooptian {
          prefs
        }
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_activities {
        id
        realty_version {
          address
          name
          time_zone_id
          id
          revision
          cleaningFeeCents
          archived
        }
        activity {
          name
          cost_cents
          details
          id
        }
        deleted_from_invoice
        happened_ts
      }
      invoice_bookings {
        deleted_from_invoice
        booking_version {
          id
          revision
          revision_ts
          end_ts
          start_ts
          status
          guest_first_name
          guest_last_name
          revenue_cents
          named_fees
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
          }
          hostfully_booking_order_version {
            hostfully_lead_id
            revision
            blob
          }
        }
        id
        booking_valuation_version {
          field_names
          id
          revision
          named_fee_formulas
          net_income_formula
          is_default
          isPlaceholder
        }
      }
      invoice_valuation_version {
        id
        revision
        formula
        isDefault
      }
      invoice_emails(order_by: { when_requested: desc }) {
        id
        when_requested
        when_acked
        when_failed
        when_succeeded
        rejection_remark
        error_remark
        invoice_revision
      }
      default_booking_valuation_version {
        field_names
        id
        revision
        is_default
        named_fee_formulas
        net_income_formula
        isPlaceholder
      }
    }
  }
`

/**
 * __useGetInvoiceQuery__
 *
 * To run a query within a React component, call `useGetInvoiceQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetInvoiceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetInvoiceQuery({
 *   variables: {
 *      username: // value for 'username'
 *      id: // value for 'id'
 *   },
 * });
 */
export function useGetInvoiceQuery(
  baseOptions?: Apollo.QueryHookOptions<GetInvoiceQuery, GetInvoiceQueryVariables>
) {
  return Apollo.useQuery<GetInvoiceQuery, GetInvoiceQueryVariables>(GetInvoiceDocument, baseOptions)
}
export function useGetInvoiceLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<GetInvoiceQuery, GetInvoiceQueryVariables>
) {
  return Apollo.useLazyQuery<GetInvoiceQuery, GetInvoiceQueryVariables>(
    GetInvoiceDocument,
    baseOptions
  )
}
export type GetInvoiceQueryHookResult = ReturnType<typeof useGetInvoiceQuery>
export type GetInvoiceLazyQueryHookResult = ReturnType<typeof useGetInvoiceLazyQuery>
export type GetInvoiceQueryResult = Apollo.QueryResult<GetInvoiceQuery, GetInvoiceQueryVariables>
export const StreamInvoiceDocument = gql`
  subscription StreamInvoice($username: String!, $id: uuid!) {
    invoice(
      where: { client_version: { kooptian: { username: { _eq: $username } } }, id: { _eq: $id } }
    ) {
      name
      archived
      deleted
      id
      date
      invoice_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      client_version {
        kooptian {
          prefs
        }
        email
        first_name
        last_name
        mailing_address
        phone_number
        management_rate
        id
        revision
      }
      invoice_activities {
        id
        realty_version {
          address
          name
          time_zone_id
          id
          revision
          cleaningFeeCents
          archived
        }
        activity {
          name
          cost_cents
          details
          id
        }
        deleted_from_invoice
        happened_ts
      }
      invoice_bookings {
        deleted_from_invoice
        booking_version {
          id
          revision
          revision_ts
          end_ts
          start_ts
          status
          guest_first_name
          guest_last_name
          revenue_cents
          named_fees
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          hostfully_booking_lead_version {
            hostfully_id
            revision
            status: blob(path: "status")
            firstName: blob(path: "firstName")
            lastName: blob(path: "lastName")
          }
          hostfully_booking_order_version {
            hostfully_lead_id
            revision
            blob
          }
        }
        id
        booking_valuation_version {
          field_names
          id
          revision
          named_fee_formulas
          net_income_formula
          is_default
          isPlaceholder
        }
      }
      invoice_valuation_version {
        id
        revision
        formula
        isDefault
      }
      invoice_emails(order_by: { when_requested: desc }) {
        id
        when_requested
        when_acked
        when_failed
        when_succeeded
        rejection_remark
        error_remark
        invoice_revision
      }
      default_booking_valuation_version {
        field_names
        id
        revision
        is_default
        named_fee_formulas
        net_income_formula
        isPlaceholder
      }
    }
  }
`

/**
 * __useStreamInvoiceSubscription__
 *
 * To run a query within a React component, call `useStreamInvoiceSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamInvoiceSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamInvoiceSubscription({
 *   variables: {
 *      username: // value for 'username'
 *      id: // value for 'id'
 *   },
 * });
 */
export function useStreamInvoiceSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamInvoiceSubscription,
    StreamInvoiceSubscriptionVariables
  >
) {
  return Apollo.useSubscription<StreamInvoiceSubscription, StreamInvoiceSubscriptionVariables>(
    StreamInvoiceDocument,
    baseOptions
  )
}
export type StreamInvoiceSubscriptionHookResult = ReturnType<typeof useStreamInvoiceSubscription>
export type StreamInvoiceSubscriptionResult = Apollo.SubscriptionResult<StreamInvoiceSubscription>
export const CreateInvoiceDocument = gql`
  mutation CreateInvoice(
    $clientId: uuid!
    $name: String!
    $invoice_valuation_id: uuid!
    $default_booking_valuation_id: uuid!
    $bookings: [invoice_booking_insert_input!]!
  ) {
    insert_invoice(
      objects: {
        client_id: $clientId
        name: $name
        invoice_valuation_id: $invoice_valuation_id
        default_booking_valuation_id: $default_booking_valuation_id
        invoice_bookings: { data: $bookings }
      }
    ) {
      returning {
        name
        archived
        deleted
        id
        date
        invoice_revisions_aggregate {
          aggregate {
            max {
              revision
            }
          }
        }
        client_version {
          kooptian {
            prefs
          }
          email
          first_name
          last_name
          mailing_address
          phone_number
          management_rate
          id
          revision
        }
        invoice_activities {
          id
          realty_version {
            address
            name
            time_zone_id
            id
            revision
            cleaningFeeCents
            archived
          }
          activity {
            name
            cost_cents
            details
            id
          }
          deleted_from_invoice
          happened_ts
        }
        invoice_bookings {
          deleted_from_invoice
          booking_version {
            id
            revision
            revision_ts
            end_ts
            start_ts
            status
            guest_first_name
            guest_last_name
            revenue_cents
            named_fees
            realty_version {
              address
              name
              time_zone_id
              id
              revision
              cleaningFeeCents
              archived
            }
            hostfully_booking_lead_version {
              hostfully_id
              revision
              status: blob(path: "status")
              firstName: blob(path: "firstName")
              lastName: blob(path: "lastName")
            }
            hostfully_booking_order_version {
              hostfully_lead_id
              revision
              blob
            }
          }
          id
          booking_valuation_version {
            field_names
            id
            revision
            named_fee_formulas
            net_income_formula
            is_default
            isPlaceholder
          }
        }
        invoice_valuation_version {
          id
          revision
          formula
          isDefault
        }
        invoice_emails(order_by: { when_requested: desc }) {
          id
          when_requested
          when_acked
          when_failed
          when_succeeded
          rejection_remark
          error_remark
          invoice_revision
        }
        default_booking_valuation_version {
          field_names
          id
          revision
          is_default
          named_fee_formulas
          net_income_formula
          isPlaceholder
        }
      }
    }
  }
`
export type CreateInvoiceMutationFn = Apollo.MutationFunction<
  CreateInvoiceMutation,
  CreateInvoiceMutationVariables
>

/**
 * __useCreateInvoiceMutation__
 *
 * To run a mutation, you first call `useCreateInvoiceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateInvoiceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createInvoiceMutation, { data, loading, error }] = useCreateInvoiceMutation({
 *   variables: {
 *      clientId: // value for 'clientId'
 *      name: // value for 'name'
 *      invoice_valuation_id: // value for 'invoice_valuation_id'
 *      default_booking_valuation_id: // value for 'default_booking_valuation_id'
 *      bookings: // value for 'bookings'
 *   },
 * });
 */
export function useCreateInvoiceMutation(
  baseOptions?: Apollo.MutationHookOptions<CreateInvoiceMutation, CreateInvoiceMutationVariables>
) {
  return Apollo.useMutation<CreateInvoiceMutation, CreateInvoiceMutationVariables>(
    CreateInvoiceDocument,
    baseOptions
  )
}
export type CreateInvoiceMutationHookResult = ReturnType<typeof useCreateInvoiceMutation>
export type CreateInvoiceMutationResult = Apollo.MutationResult<CreateInvoiceMutation>
export type CreateInvoiceMutationOptions = Apollo.BaseMutationOptions<
  CreateInvoiceMutation,
  CreateInvoiceMutationVariables
>
export const UpdateInvoiceFieldsDocument = gql`
  mutation UpdateInvoiceFields(
    $invoiceDeleted: Boolean
    $invoiceName: String
    $invoiceArchived: Boolean
    $invoiceId: uuid!
    $invoiceValuationId: uuid!
  ) {
    update_invoice(
      where: { id: { _eq: $invoiceId } }
      _set: {
        name: $invoiceName
        archived: $invoiceArchived
        invoice_valuation_id: $invoiceValuationId
        deleted: $invoiceDeleted
      }
    ) {
      affected_rows
    }
  }
`
export type UpdateInvoiceFieldsMutationFn = Apollo.MutationFunction<
  UpdateInvoiceFieldsMutation,
  UpdateInvoiceFieldsMutationVariables
>

/**
 * __useUpdateInvoiceFieldsMutation__
 *
 * To run a mutation, you first call `useUpdateInvoiceFieldsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateInvoiceFieldsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateInvoiceFieldsMutation, { data, loading, error }] = useUpdateInvoiceFieldsMutation({
 *   variables: {
 *      invoiceDeleted: // value for 'invoiceDeleted'
 *      invoiceName: // value for 'invoiceName'
 *      invoiceArchived: // value for 'invoiceArchived'
 *      invoiceId: // value for 'invoiceId'
 *      invoiceValuationId: // value for 'invoiceValuationId'
 *   },
 * });
 */
export function useUpdateInvoiceFieldsMutation(
  baseOptions?: Apollo.MutationHookOptions<
    UpdateInvoiceFieldsMutation,
    UpdateInvoiceFieldsMutationVariables
  >
) {
  return Apollo.useMutation<UpdateInvoiceFieldsMutation, UpdateInvoiceFieldsMutationVariables>(
    UpdateInvoiceFieldsDocument,
    baseOptions
  )
}
export type UpdateInvoiceFieldsMutationHookResult = ReturnType<
  typeof useUpdateInvoiceFieldsMutation
>
export type UpdateInvoiceFieldsMutationResult = Apollo.MutationResult<UpdateInvoiceFieldsMutation>
export type UpdateInvoiceFieldsMutationOptions = Apollo.BaseMutationOptions<
  UpdateInvoiceFieldsMutation,
  UpdateInvoiceFieldsMutationVariables
>
export const UpdateInvoiceDocument = gql`
  mutation UpdateInvoice(
    $bookings: [invoice_booking_insert_input!]!
    $activities: [invoice_activity_insert_input!]!
    $invoiceDeleted: Boolean
    $invoiceName: String
    $invoiceArchived: Boolean
    $invoiceId: uuid!
    $invoiceValuationId: uuid!
  ) {
    insert_invoice_booking(
      objects: $bookings
      on_conflict: {
        constraint: invoice_booking_invoice_id_booking_id_key
        update_columns: [deleted_from_invoice, booking_valuation_id]
      }
    ) {
      affected_rows
    }
    insert_invoice_activity(
      objects: $activities
      on_conflict: {
        constraint: invoice_activity_pkey
        update_columns: [deleted_from_invoice, happened_ts, activity_id, activity_revision]
      }
    ) {
      affected_rows
    }
    update_invoice(
      where: { id: { _eq: $invoiceId } }
      _set: {
        name: $invoiceName
        archived: $invoiceArchived
        invoice_valuation_id: $invoiceValuationId
        deleted: $invoiceDeleted
      }
    ) {
      affected_rows
    }
  }
`
export type UpdateInvoiceMutationFn = Apollo.MutationFunction<
  UpdateInvoiceMutation,
  UpdateInvoiceMutationVariables
>

/**
 * __useUpdateInvoiceMutation__
 *
 * To run a mutation, you first call `useUpdateInvoiceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateInvoiceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateInvoiceMutation, { data, loading, error }] = useUpdateInvoiceMutation({
 *   variables: {
 *      bookings: // value for 'bookings'
 *      activities: // value for 'activities'
 *      invoiceDeleted: // value for 'invoiceDeleted'
 *      invoiceName: // value for 'invoiceName'
 *      invoiceArchived: // value for 'invoiceArchived'
 *      invoiceId: // value for 'invoiceId'
 *      invoiceValuationId: // value for 'invoiceValuationId'
 *   },
 * });
 */
export function useUpdateInvoiceMutation(
  baseOptions?: Apollo.MutationHookOptions<UpdateInvoiceMutation, UpdateInvoiceMutationVariables>
) {
  return Apollo.useMutation<UpdateInvoiceMutation, UpdateInvoiceMutationVariables>(
    UpdateInvoiceDocument,
    baseOptions
  )
}
export type UpdateInvoiceMutationHookResult = ReturnType<typeof useUpdateInvoiceMutation>
export type UpdateInvoiceMutationResult = Apollo.MutationResult<UpdateInvoiceMutation>
export type UpdateInvoiceMutationOptions = Apollo.BaseMutationOptions<
  UpdateInvoiceMutation,
  UpdateInvoiceMutationVariables
>
export const CreateInvoiceBatchDocument = gql`
  mutation CreateInvoiceBatch($invoices: [invoice_insert_input!]!) {
    insert_invoice(objects: $invoices) {
      affected_rows
    }
  }
`
export type CreateInvoiceBatchMutationFn = Apollo.MutationFunction<
  CreateInvoiceBatchMutation,
  CreateInvoiceBatchMutationVariables
>

/**
 * __useCreateInvoiceBatchMutation__
 *
 * To run a mutation, you first call `useCreateInvoiceBatchMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateInvoiceBatchMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createInvoiceBatchMutation, { data, loading, error }] = useCreateInvoiceBatchMutation({
 *   variables: {
 *      invoices: // value for 'invoices'
 *   },
 * });
 */
export function useCreateInvoiceBatchMutation(
  baseOptions?: Apollo.MutationHookOptions<
    CreateInvoiceBatchMutation,
    CreateInvoiceBatchMutationVariables
  >
) {
  return Apollo.useMutation<CreateInvoiceBatchMutation, CreateInvoiceBatchMutationVariables>(
    CreateInvoiceBatchDocument,
    baseOptions
  )
}
export type CreateInvoiceBatchMutationHookResult = ReturnType<typeof useCreateInvoiceBatchMutation>
export type CreateInvoiceBatchMutationResult = Apollo.MutationResult<CreateInvoiceBatchMutation>
export type CreateInvoiceBatchMutationOptions = Apollo.BaseMutationOptions<
  CreateInvoiceBatchMutation,
  CreateInvoiceBatchMutationVariables
>
export const InitInvoiceValuationsDocument = gql`
  query InitInvoiceValuations($username: String!) {
    invoice_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
      formula
      isDefault
    }
  }
`

/**
 * __useInitInvoiceValuationsQuery__
 *
 * To run a query within a React component, call `useInitInvoiceValuationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitInvoiceValuationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitInvoiceValuationsQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitInvoiceValuationsQuery(
  baseOptions?: Apollo.QueryHookOptions<
    InitInvoiceValuationsQuery,
    InitInvoiceValuationsQueryVariables
  >
) {
  return Apollo.useQuery<InitInvoiceValuationsQuery, InitInvoiceValuationsQueryVariables>(
    InitInvoiceValuationsDocument,
    baseOptions
  )
}
export function useInitInvoiceValuationsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    InitInvoiceValuationsQuery,
    InitInvoiceValuationsQueryVariables
  >
) {
  return Apollo.useLazyQuery<InitInvoiceValuationsQuery, InitInvoiceValuationsQueryVariables>(
    InitInvoiceValuationsDocument,
    baseOptions
  )
}
export type InitInvoiceValuationsQueryHookResult = ReturnType<typeof useInitInvoiceValuationsQuery>
export type InitInvoiceValuationsLazyQueryHookResult = ReturnType<
  typeof useInitInvoiceValuationsLazyQuery
>
export type InitInvoiceValuationsQueryResult = Apollo.QueryResult<
  InitInvoiceValuationsQuery,
  InitInvoiceValuationsQueryVariables
>
export const StreamInvoiceValuationsDocument = gql`
  subscription StreamInvoiceValuations($username: String!) {
    invoice_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
      formula
      isDefault
    }
  }
`

/**
 * __useStreamInvoiceValuationsSubscription__
 *
 * To run a query within a React component, call `useStreamInvoiceValuationsSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamInvoiceValuationsSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamInvoiceValuationsSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamInvoiceValuationsSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamInvoiceValuationsSubscription,
    StreamInvoiceValuationsSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamInvoiceValuationsSubscription,
    StreamInvoiceValuationsSubscriptionVariables
  >(StreamInvoiceValuationsDocument, baseOptions)
}
export type StreamInvoiceValuationsSubscriptionHookResult = ReturnType<
  typeof useStreamInvoiceValuationsSubscription
>
export type StreamInvoiceValuationsSubscriptionResult = Apollo.SubscriptionResult<
  StreamInvoiceValuationsSubscription
>
export const InsertInvoiceValuationDocument = gql`
  mutation InsertInvoiceValuation(
    $kooptianId: uuid!
    $id: uuid!
    $isDefault: Boolean!
    $formula: jsonb!
  ) {
    insert_invoice_valuation_one(
      object: { id: $id, isDefault: $isDefault, kooptianId: $kooptianId, formula: $formula }
    ) {
      id
    }
  }
`
export type InsertInvoiceValuationMutationFn = Apollo.MutationFunction<
  InsertInvoiceValuationMutation,
  InsertInvoiceValuationMutationVariables
>

/**
 * __useInsertInvoiceValuationMutation__
 *
 * To run a mutation, you first call `useInsertInvoiceValuationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useInsertInvoiceValuationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [insertInvoiceValuationMutation, { data, loading, error }] = useInsertInvoiceValuationMutation({
 *   variables: {
 *      kooptianId: // value for 'kooptianId'
 *      id: // value for 'id'
 *      isDefault: // value for 'isDefault'
 *      formula: // value for 'formula'
 *   },
 * });
 */
export function useInsertInvoiceValuationMutation(
  baseOptions?: Apollo.MutationHookOptions<
    InsertInvoiceValuationMutation,
    InsertInvoiceValuationMutationVariables
  >
) {
  return Apollo.useMutation<
    InsertInvoiceValuationMutation,
    InsertInvoiceValuationMutationVariables
  >(InsertInvoiceValuationDocument, baseOptions)
}
export type InsertInvoiceValuationMutationHookResult = ReturnType<
  typeof useInsertInvoiceValuationMutation
>
export type InsertInvoiceValuationMutationResult = Apollo.MutationResult<
  InsertInvoiceValuationMutation
>
export type InsertInvoiceValuationMutationOptions = Apollo.BaseMutationOptions<
  InsertInvoiceValuationMutation,
  InsertInvoiceValuationMutationVariables
>
export const InitPrefsDocument = gql`
  query InitPrefs($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      prefs
    }
  }
`

/**
 * __useInitPrefsQuery__
 *
 * To run a query within a React component, call `useInitPrefsQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitPrefsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitPrefsQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitPrefsQuery(
  baseOptions?: Apollo.QueryHookOptions<InitPrefsQuery, InitPrefsQueryVariables>
) {
  return Apollo.useQuery<InitPrefsQuery, InitPrefsQueryVariables>(InitPrefsDocument, baseOptions)
}
export function useInitPrefsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitPrefsQuery, InitPrefsQueryVariables>
) {
  return Apollo.useLazyQuery<InitPrefsQuery, InitPrefsQueryVariables>(
    InitPrefsDocument,
    baseOptions
  )
}
export type InitPrefsQueryHookResult = ReturnType<typeof useInitPrefsQuery>
export type InitPrefsLazyQueryHookResult = ReturnType<typeof useInitPrefsLazyQuery>
export type InitPrefsQueryResult = Apollo.QueryResult<InitPrefsQuery, InitPrefsQueryVariables>
export const StreamPrefsDocument = gql`
  subscription StreamPrefs($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      prefs
    }
  }
`

/**
 * __useStreamPrefsSubscription__
 *
 * To run a query within a React component, call `useStreamPrefsSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamPrefsSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamPrefsSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamPrefsSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamPrefsSubscription,
    StreamPrefsSubscriptionVariables
  >
) {
  return Apollo.useSubscription<StreamPrefsSubscription, StreamPrefsSubscriptionVariables>(
    StreamPrefsDocument,
    baseOptions
  )
}
export type StreamPrefsSubscriptionHookResult = ReturnType<typeof useStreamPrefsSubscription>
export type StreamPrefsSubscriptionResult = Apollo.SubscriptionResult<StreamPrefsSubscription>
export const UpdatePrefsDocument = gql`
  mutation UpdatePrefs($username: String!, $value: jsonb!) {
    update_kooptian(where: { username: { _eq: $username } }, _set: { prefs: $value }) {
      returning {
        prefs
      }
    }
  }
`
export type UpdatePrefsMutationFn = Apollo.MutationFunction<
  UpdatePrefsMutation,
  UpdatePrefsMutationVariables
>

/**
 * __useUpdatePrefsMutation__
 *
 * To run a mutation, you first call `useUpdatePrefsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdatePrefsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updatePrefsMutation, { data, loading, error }] = useUpdatePrefsMutation({
 *   variables: {
 *      username: // value for 'username'
 *      value: // value for 'value'
 *   },
 * });
 */
export function useUpdatePrefsMutation(
  baseOptions?: Apollo.MutationHookOptions<UpdatePrefsMutation, UpdatePrefsMutationVariables>
) {
  return Apollo.useMutation<UpdatePrefsMutation, UpdatePrefsMutationVariables>(
    UpdatePrefsDocument,
    baseOptions
  )
}
export type UpdatePrefsMutationHookResult = ReturnType<typeof useUpdatePrefsMutation>
export type UpdatePrefsMutationResult = Apollo.MutationResult<UpdatePrefsMutation>
export type UpdatePrefsMutationOptions = Apollo.BaseMutationOptions<
  UpdatePrefsMutation,
  UpdatePrefsMutationVariables
>
export const CreatePrefsIfAbsentDocument = gql`
  mutation CreatePrefsIfAbsent($username: String!, $value: jsonb!) {
    update_kooptian(
      where: { username: { _eq: $username }, prefs: { _is_null: true } }
      _set: { prefs: $value }
    ) {
      returning {
        prefs
      }
    }
  }
`
export type CreatePrefsIfAbsentMutationFn = Apollo.MutationFunction<
  CreatePrefsIfAbsentMutation,
  CreatePrefsIfAbsentMutationVariables
>

/**
 * __useCreatePrefsIfAbsentMutation__
 *
 * To run a mutation, you first call `useCreatePrefsIfAbsentMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreatePrefsIfAbsentMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createPrefsIfAbsentMutation, { data, loading, error }] = useCreatePrefsIfAbsentMutation({
 *   variables: {
 *      username: // value for 'username'
 *      value: // value for 'value'
 *   },
 * });
 */
export function useCreatePrefsIfAbsentMutation(
  baseOptions?: Apollo.MutationHookOptions<
    CreatePrefsIfAbsentMutation,
    CreatePrefsIfAbsentMutationVariables
  >
) {
  return Apollo.useMutation<CreatePrefsIfAbsentMutation, CreatePrefsIfAbsentMutationVariables>(
    CreatePrefsIfAbsentDocument,
    baseOptions
  )
}
export type CreatePrefsIfAbsentMutationHookResult = ReturnType<
  typeof useCreatePrefsIfAbsentMutation
>
export type CreatePrefsIfAbsentMutationResult = Apollo.MutationResult<CreatePrefsIfAbsentMutation>
export type CreatePrefsIfAbsentMutationOptions = Apollo.BaseMutationOptions<
  CreatePrefsIfAbsentMutation,
  CreatePrefsIfAbsentMutationVariables
>
export const InitRealtiesDocument = gql`
  query InitRealties($username: String!, $where: realty_bool_exp = {}) {
    realty(where: { _and: [{ kooptian: { username: { _eq: $username } } }, $where] }) {
      id
      address
      name
      time_zone_id
      archived
      cleaningFeeCents
      client_version {
        id
        revision
        email
        first_name
        last_name
        phone_number
        management_rate
      }
      bookings(
        where: {
          hostfully_booking_lead_version: {
            status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
          }
        }
      ) {
        id
        start_ts
        end_ts
        status
        guest_first_name
        guest_last_name
        revenue_cents
        named_fees
      }
    }
  }
`

/**
 * __useInitRealtiesQuery__
 *
 * To run a query within a React component, call `useInitRealtiesQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitRealtiesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitRealtiesQuery({
 *   variables: {
 *      username: // value for 'username'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useInitRealtiesQuery(
  baseOptions?: Apollo.QueryHookOptions<InitRealtiesQuery, InitRealtiesQueryVariables>
) {
  return Apollo.useQuery<InitRealtiesQuery, InitRealtiesQueryVariables>(
    InitRealtiesDocument,
    baseOptions
  )
}
export function useInitRealtiesLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<InitRealtiesQuery, InitRealtiesQueryVariables>
) {
  return Apollo.useLazyQuery<InitRealtiesQuery, InitRealtiesQueryVariables>(
    InitRealtiesDocument,
    baseOptions
  )
}
export type InitRealtiesQueryHookResult = ReturnType<typeof useInitRealtiesQuery>
export type InitRealtiesLazyQueryHookResult = ReturnType<typeof useInitRealtiesLazyQuery>
export type InitRealtiesQueryResult = Apollo.QueryResult<
  InitRealtiesQuery,
  InitRealtiesQueryVariables
>
export const StreamRealtiesDocument = gql`
  subscription StreamRealties($username: String!, $where: realty_bool_exp = {}) {
    realty(where: { _and: [{ kooptian: { username: { _eq: $username } } }, $where] }) {
      id
      address
      name
      time_zone_id
      archived
      cleaningFeeCents
      client_version {
        id
        revision
        email
        first_name
        last_name
        phone_number
        management_rate
      }
      bookings(
        where: {
          hostfully_booking_lead_version: {
            status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
          }
        }
      ) {
        id
        start_ts
        end_ts
        status
        guest_first_name
        guest_last_name
        revenue_cents
        named_fees
      }
    }
  }
`

/**
 * __useStreamRealtiesSubscription__
 *
 * To run a query within a React component, call `useStreamRealtiesSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamRealtiesSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamRealtiesSubscription({
 *   variables: {
 *      username: // value for 'username'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useStreamRealtiesSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamRealtiesSubscription,
    StreamRealtiesSubscriptionVariables
  >
) {
  return Apollo.useSubscription<StreamRealtiesSubscription, StreamRealtiesSubscriptionVariables>(
    StreamRealtiesDocument,
    baseOptions
  )
}
export type StreamRealtiesSubscriptionHookResult = ReturnType<typeof useStreamRealtiesSubscription>
export type StreamRealtiesSubscriptionResult = Apollo.SubscriptionResult<StreamRealtiesSubscription>
export const InitRealtyClientCheckDocument = gql`
  query InitRealtyClientCheck($username: String!) {
    realty(where: { archived: { _eq: false }, kooptian: { username: { _eq: $username } } }) {
      client_id
    }
  }
`

/**
 * __useInitRealtyClientCheckQuery__
 *
 * To run a query within a React component, call `useInitRealtyClientCheckQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitRealtyClientCheckQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitRealtyClientCheckQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitRealtyClientCheckQuery(
  baseOptions?: Apollo.QueryHookOptions<
    InitRealtyClientCheckQuery,
    InitRealtyClientCheckQueryVariables
  >
) {
  return Apollo.useQuery<InitRealtyClientCheckQuery, InitRealtyClientCheckQueryVariables>(
    InitRealtyClientCheckDocument,
    baseOptions
  )
}
export function useInitRealtyClientCheckLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    InitRealtyClientCheckQuery,
    InitRealtyClientCheckQueryVariables
  >
) {
  return Apollo.useLazyQuery<InitRealtyClientCheckQuery, InitRealtyClientCheckQueryVariables>(
    InitRealtyClientCheckDocument,
    baseOptions
  )
}
export type InitRealtyClientCheckQueryHookResult = ReturnType<typeof useInitRealtyClientCheckQuery>
export type InitRealtyClientCheckLazyQueryHookResult = ReturnType<
  typeof useInitRealtyClientCheckLazyQuery
>
export type InitRealtyClientCheckQueryResult = Apollo.QueryResult<
  InitRealtyClientCheckQuery,
  InitRealtyClientCheckQueryVariables
>
export const StreamRealtyClientCheckDocument = gql`
  subscription StreamRealtyClientCheck($username: String!) {
    realty(where: { archived: { _eq: false }, kooptian: { username: { _eq: $username } } }) {
      client_id
    }
  }
`

/**
 * __useStreamRealtyClientCheckSubscription__
 *
 * To run a query within a React component, call `useStreamRealtyClientCheckSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamRealtyClientCheckSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamRealtyClientCheckSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamRealtyClientCheckSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamRealtyClientCheckSubscription,
    StreamRealtyClientCheckSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamRealtyClientCheckSubscription,
    StreamRealtyClientCheckSubscriptionVariables
  >(StreamRealtyClientCheckDocument, baseOptions)
}
export type StreamRealtyClientCheckSubscriptionHookResult = ReturnType<
  typeof useStreamRealtyClientCheckSubscription
>
export type StreamRealtyClientCheckSubscriptionResult = Apollo.SubscriptionResult<
  StreamRealtyClientCheckSubscription
>
export const InitRealtiesOfClientDocument = gql`
  query InitRealtiesOfClient($username: String!, $clientId: uuid!) {
    realty(
      where: {
        kooptian: { username: { _eq: $username } }
        client_version: { id: { _eq: $clientId } }
      }
    ) {
      id
      address
      name
      time_zone_id
      archived
      cleaningFeeCents
      client_version {
        id
        revision
        email
        first_name
        last_name
        phone_number
        management_rate
      }
      bookings(
        where: {
          realty_version: { client_id: { _eq: $clientId } }
          hostfully_booking_lead_version: {
            status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
          }
        }
      ) {
        id
        start_ts
        end_ts
        status
        guest_first_name
        guest_last_name
        revenue_cents
        named_fees
        hostfully_booking_lead_version {
          hostfully_id
          revision
          status
          guest_first_name
          guest_last_name
        }
        hostfully_booking_order_version {
          hostfully_lead_id
          revision
        }
      }
    }
  }
`

/**
 * __useInitRealtiesOfClientQuery__
 *
 * To run a query within a React component, call `useInitRealtiesOfClientQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitRealtiesOfClientQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitRealtiesOfClientQuery({
 *   variables: {
 *      username: // value for 'username'
 *      clientId: // value for 'clientId'
 *   },
 * });
 */
export function useInitRealtiesOfClientQuery(
  baseOptions?: Apollo.QueryHookOptions<
    InitRealtiesOfClientQuery,
    InitRealtiesOfClientQueryVariables
  >
) {
  return Apollo.useQuery<InitRealtiesOfClientQuery, InitRealtiesOfClientQueryVariables>(
    InitRealtiesOfClientDocument,
    baseOptions
  )
}
export function useInitRealtiesOfClientLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    InitRealtiesOfClientQuery,
    InitRealtiesOfClientQueryVariables
  >
) {
  return Apollo.useLazyQuery<InitRealtiesOfClientQuery, InitRealtiesOfClientQueryVariables>(
    InitRealtiesOfClientDocument,
    baseOptions
  )
}
export type InitRealtiesOfClientQueryHookResult = ReturnType<typeof useInitRealtiesOfClientQuery>
export type InitRealtiesOfClientLazyQueryHookResult = ReturnType<
  typeof useInitRealtiesOfClientLazyQuery
>
export type InitRealtiesOfClientQueryResult = Apollo.QueryResult<
  InitRealtiesOfClientQuery,
  InitRealtiesOfClientQueryVariables
>
export const StreamRealtiesOfClientDocument = gql`
  subscription StreamRealtiesOfClient($username: String!, $clientId: uuid!) {
    realty(
      where: {
        kooptian: { username: { _eq: $username } }
        client_version: { id: { _eq: $clientId } }
      }
    ) {
      id
      address
      name
      time_zone_id
      archived
      cleaningFeeCents
      client_version {
        id
        revision
        email
        first_name
        last_name
        phone_number
        management_rate
      }
      bookings(
        where: {
          realty_version: { client_id: { _eq: $clientId } }
          hostfully_booking_lead_version: {
            status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"] }
          }
        }
      ) {
        id
        start_ts
        end_ts
        status
        guest_first_name
        guest_last_name
        revenue_cents
        named_fees
        hostfully_booking_lead_version {
          hostfully_id
          revision
          status
          guest_first_name
          guest_last_name
        }
        hostfully_booking_order_version {
          hostfully_lead_id
          revision
        }
      }
    }
  }
`

/**
 * __useStreamRealtiesOfClientSubscription__
 *
 * To run a query within a React component, call `useStreamRealtiesOfClientSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamRealtiesOfClientSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamRealtiesOfClientSubscription({
 *   variables: {
 *      username: // value for 'username'
 *      clientId: // value for 'clientId'
 *   },
 * });
 */
export function useStreamRealtiesOfClientSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamRealtiesOfClientSubscription,
    StreamRealtiesOfClientSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamRealtiesOfClientSubscription,
    StreamRealtiesOfClientSubscriptionVariables
  >(StreamRealtiesOfClientDocument, baseOptions)
}
export type StreamRealtiesOfClientSubscriptionHookResult = ReturnType<
  typeof useStreamRealtiesOfClientSubscription
>
export type StreamRealtiesOfClientSubscriptionResult = Apollo.SubscriptionResult<
  StreamRealtiesOfClientSubscription
>
export const InitImportEverSucceededDocument = gql`
  query InitImportEverSucceeded($username: String!) {
    import_request(
      where: { kooptian: { username: { _eq: $username } }, ever_succeeded: { _eq: true } }
    ) {
      ever_succeeded
    }
  }
`

/**
 * __useInitImportEverSucceededQuery__
 *
 * To run a query within a React component, call `useInitImportEverSucceededQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitImportEverSucceededQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitImportEverSucceededQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitImportEverSucceededQuery(
  baseOptions?: Apollo.QueryHookOptions<
    InitImportEverSucceededQuery,
    InitImportEverSucceededQueryVariables
  >
) {
  return Apollo.useQuery<InitImportEverSucceededQuery, InitImportEverSucceededQueryVariables>(
    InitImportEverSucceededDocument,
    baseOptions
  )
}
export function useInitImportEverSucceededLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    InitImportEverSucceededQuery,
    InitImportEverSucceededQueryVariables
  >
) {
  return Apollo.useLazyQuery<InitImportEverSucceededQuery, InitImportEverSucceededQueryVariables>(
    InitImportEverSucceededDocument,
    baseOptions
  )
}
export type InitImportEverSucceededQueryHookResult = ReturnType<
  typeof useInitImportEverSucceededQuery
>
export type InitImportEverSucceededLazyQueryHookResult = ReturnType<
  typeof useInitImportEverSucceededLazyQuery
>
export type InitImportEverSucceededQueryResult = Apollo.QueryResult<
  InitImportEverSucceededQuery,
  InitImportEverSucceededQueryVariables
>
export const StreamImportEverSucceededDocument = gql`
  subscription StreamImportEverSucceeded($username: String!) {
    import_request(
      where: { kooptian: { username: { _eq: $username } }, ever_succeeded: { _eq: true } }
    ) {
      ever_succeeded
    }
  }
`

/**
 * __useStreamImportEverSucceededSubscription__
 *
 * To run a query within a React component, call `useStreamImportEverSucceededSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamImportEverSucceededSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamImportEverSucceededSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamImportEverSucceededSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamImportEverSucceededSubscription,
    StreamImportEverSucceededSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamImportEverSucceededSubscription,
    StreamImportEverSucceededSubscriptionVariables
  >(StreamImportEverSucceededDocument, baseOptions)
}
export type StreamImportEverSucceededSubscriptionHookResult = ReturnType<
  typeof useStreamImportEverSucceededSubscription
>
export type StreamImportEverSucceededSubscriptionResult = Apollo.SubscriptionResult<
  StreamImportEverSucceededSubscription
>
export const InitLandingImportStateDocument = gql`
  query InitLandingImportState($username: String!) {
    import_request(where: { kooptian: { username: { _eq: $username } } }) {
      id
      ever_succeeded
      most_recent_terminated
    }
  }
`

/**
 * __useInitLandingImportStateQuery__
 *
 * To run a query within a React component, call `useInitLandingImportStateQuery` and pass it any options that fit your needs.
 * When your component renders, `useInitLandingImportStateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useInitLandingImportStateQuery({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useInitLandingImportStateQuery(
  baseOptions?: Apollo.QueryHookOptions<
    InitLandingImportStateQuery,
    InitLandingImportStateQueryVariables
  >
) {
  return Apollo.useQuery<InitLandingImportStateQuery, InitLandingImportStateQueryVariables>(
    InitLandingImportStateDocument,
    baseOptions
  )
}
export function useInitLandingImportStateLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<
    InitLandingImportStateQuery,
    InitLandingImportStateQueryVariables
  >
) {
  return Apollo.useLazyQuery<InitLandingImportStateQuery, InitLandingImportStateQueryVariables>(
    InitLandingImportStateDocument,
    baseOptions
  )
}
export type InitLandingImportStateQueryHookResult = ReturnType<
  typeof useInitLandingImportStateQuery
>
export type InitLandingImportStateLazyQueryHookResult = ReturnType<
  typeof useInitLandingImportStateLazyQuery
>
export type InitLandingImportStateQueryResult = Apollo.QueryResult<
  InitLandingImportStateQuery,
  InitLandingImportStateQueryVariables
>
export const StreamLandingImportStateDocument = gql`
  subscription StreamLandingImportState($username: String!) {
    import_request(where: { kooptian: { username: { _eq: $username } } }) {
      id
      ever_succeeded
      most_recent_terminated
    }
  }
`

/**
 * __useStreamLandingImportStateSubscription__
 *
 * To run a query within a React component, call `useStreamLandingImportStateSubscription` and pass it any options that fit your needs.
 * When your component renders, `useStreamLandingImportStateSubscription` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the subscription, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStreamLandingImportStateSubscription({
 *   variables: {
 *      username: // value for 'username'
 *   },
 * });
 */
export function useStreamLandingImportStateSubscription(
  baseOptions?: Apollo.SubscriptionHookOptions<
    StreamLandingImportStateSubscription,
    StreamLandingImportStateSubscriptionVariables
  >
) {
  return Apollo.useSubscription<
    StreamLandingImportStateSubscription,
    StreamLandingImportStateSubscriptionVariables
  >(StreamLandingImportStateDocument, baseOptions)
}
export type StreamLandingImportStateSubscriptionHookResult = ReturnType<
  typeof useStreamLandingImportStateSubscription
>
export type StreamLandingImportStateSubscriptionResult = Apollo.SubscriptionResult<
  StreamLandingImportStateSubscription
>
