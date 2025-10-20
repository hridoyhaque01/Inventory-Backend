export class SerializedDealer {
  constructor(partial: Partial<SerializedDealer>) {
    Object.assign(this, partial);
    Object.keys(this).forEach((key) => {
      if (this[key] === 'N/A') {
        this[key] = '';
      }
    });
  }
}
