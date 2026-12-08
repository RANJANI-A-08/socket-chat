
describe("Jest Matchers Unit Testing", () => {

    // 1. toBe() - Primitive Equality
    test("toBe - Check primitive equality", () => {
        expect(10 + 5).toBe(15);
    });

    // 2. toEqual() - Deep Equality
    test("toEqual - Check object equality", () => {
        const user = {
            name: "Rahul",
            role: "member"
        };

        expect(user).toEqual({
            name: "Rahul",
            role: "member"
        });
    });

    // 3. toBeTruthy() - Check Truthy Value
    test("toBeTruthy - Check truthy value", () => {
        const username = "Rahul";

        expect(username).toBeTruthy();
    });

    // 4. toBeFalsy() - Check Falsy Value
    test("toBeFalsy - Check falsy value", () => {
        const username = "";

        expect(username).toBeFalsy();
    });

    // 5. toContain() - Check Array Contains Value
    test("toContain - Check array contains value", () => {
        const users = ["Rahul", "Arun", "Priya"];

        expect(users).toContain("Arun");
    });

    // 6. toHaveLength() - Check Length
    test("toHaveLength - Check length", () => {
        const message = "Hello";

        expect(message).toHaveLength(5);
    });

    // 7. toThrow() - Check Error
    test("toThrow - Check function throws error", () => {
        const checkAge = () => {
            throw new Error("Invalid age");
        };

        expect(checkAge).toThrow("Invalid age");
    });

    // 8. toHaveProperty() - Check Object Property
    test("toHaveProperty - Check object property", () => {
        const user = {
            name: "Rahul",
            role: "member"
        };

        expect(user).toHaveProperty("name");
        expect(user).toHaveProperty("role", "member");
    });

    // 9. Complete User Object Example
    test("check user object", () => {
        const user = {
            name: "Rahul",
            role: "member"
        };

        expect(user).toHaveProperty("name");
        expect(user).toHaveProperty("role");

        expect(user).toEqual({
            name: "Rahul",
            role: "member"
        });
    });

});
