export class SerializedProduct {
  constructor(partial: Partial<SerializedProduct>) {
    Object.assign(this, partial);
    Object.keys(this).forEach((key) => {
      if (this[key] === 'N/A') {
        this[key] = '';
      }
    });
  }
}
