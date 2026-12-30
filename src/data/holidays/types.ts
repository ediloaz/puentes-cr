/** A public holiday on a fixed calendar date. */
export interface Holiday {
  /** Stable slug, shared across years. It is part of shareable URLs: never rename it. */
  readonly id: string;
  /** Calendar date as `YYYY-MM-DD`, with no time or time zone. */
  readonly date: string;
  /** Display name in Costa Rican Spanish. */
  readonly name: string;
}

/** Official holidays of one year and where they come from. */
export interface HolidayYear {
  readonly year: number;
  readonly source: {
    /** Official document the dates were checked against. */
    readonly url: string;
    /** Date the source was consulted, as `YYYY-MM-DD`. */
    readonly consultedOn: string;
  };
  /** Holidays sorted by date. */
  readonly holidays: readonly Holiday[];
}
