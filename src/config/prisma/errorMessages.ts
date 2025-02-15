const prismaErrorMessages: Record<string, string> = {
  // P1000 to P1003: Database connection issues
  P1000: 'Connection to the database failed.',
  P1001: 'Database server not found or rejected connection.',
  P1002: 'Invalid connection string.',
  P1003: 'Database does not exist.',

  // P2000 to P2003: Query related errors
  P2000: 'Invalid value for the query parameter.',
  P2001: 'Record not found.',
  P2002: 'Unique constraint violation. Duplicate value found.',
  P2003: 'Foreign key constraint failed.',

  // P2010 to P2013: Update and delete issues
  P2010: 'The value for a required field is missing.',
  P2011: 'Field value is too large or too small.',
  P2012: 'An operation is conflicting with other operations on the database.',
  P2013: 'The queried field is not a part of the schema.',

  // P2020 to P2025: Miscellaneous errors
  P2020: 'Error in the provided data type.',
  P2025: 'Record not found.',
  P2026: 'Related records cannot be created.',

  // P2030: Transaction related errors
  P2030: 'Transaction failed.',

  // P3000 to P3003: Validation related errors
  P3000: 'Invalid data validation.',
  P3001: 'Data validation failed for a relation.',
  P3002: 'Failed to resolve the query during the operation.',

  // P4000 to P4002: Engine errors
  P4000: 'Unknown error from Prisma engine.',
  P4001: 'The Prisma engine has an internal issue.',
  P4002: 'Prisma engine could not execute the operation.',

  // P5000: Database not supported
  P5000: 'This database is not supported by Prisma.',

  // P6000: Prisma Client initialization failure
  P6000: 'Prisma Client failed to initialize.',

  // Other generic errors
  P9999: 'An unknown error occurred with Prisma.',
};

export default prismaErrorMessages;
