export const counterClass = (Base, manual) => class Counter extends Base {

    value = 0;

    increment () {
        this.value += 1;
        if (manual) {
            this.redraw();
        }
    }

};
