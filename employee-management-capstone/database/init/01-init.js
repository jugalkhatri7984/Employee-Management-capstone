// Runs automatically on the first start when the database volume is empty.
// MongoDB creates the database and collection when the first document is inserted.
const appDb = db.getSiblingDB('employeedb');
appDb.createCollection('employees');
appDb.employees.createIndex({ email: 1 }, { unique: true });
print('Employee database and unique email index are ready.');
