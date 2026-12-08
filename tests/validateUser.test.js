
import { validateUser } from "../utils/validateUser.js";

describe("User Validation Unit Testing", () => {

    test("Valid username and password", () => {
        expect(validateUser("Ranjani", "hello123")).toBe(true);
    });

    test("Empty username", () => {
        expect(validateUser("", "hello123")).toBe(false);
    });

    test("Empty password", () => {
        expect(validateUser("Ranjani", "")).toBe(false);
    });

    test("Short username", () => {
        expect(validateUser("AB", "hello123")).toBe(false);
    });

    test("Short password", () => {
        expect(validateUser("Ranjani", "123")).toBe(false);
    });

});
