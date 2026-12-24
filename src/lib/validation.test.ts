import {
  sanitizeString,
  sanitizeName,
  sanitizeEmail,
  sanitizePhone,
  sanitizeService,
  sanitizeMessage,
  validateEmail,
  validatePhone,
} from "@/lib/validation";

describe("validation", () => {
  describe("sanitizeString", () => {
    it("strips HTML tags", () => {
      expect(sanitizeString("<b>hello</b>", 100)).toBe("hello");
      expect(sanitizeString("<script>alert('x')</script>hi", 100)).toBe("hi");
    });

    it("collapses whitespace", () => {
      expect(sanitizeString("a   b    c", 100)).toBe("a b c");
    });

    it("trims leading and trailing whitespace", () => {
      expect(sanitizeString("  hello  ", 100)).toBe("hello");
    });

    it("truncates to max length", () => {
      expect(sanitizeString("a".repeat(500), 10).length).toBe(10);
    });

    it("returns empty string for non-string", () => {
      expect(sanitizeString(null as any, 100)).toBe("");
      expect(sanitizeString(undefined as any, 100)).toBe("");
    });
  });

  describe("sanitizeName", () => {
    it("strips tags from name", () => {
      expect(sanitizeName("<b>John</b>")).toBe("John");
    });

    it("truncates long names", () => {
      expect(sanitizeName("a".repeat(200)).length).toBeLessThanOrEqual(120);
    });
  });

  describe("sanitizeEmail", () => {
    it("lowercases email", () => {
      expect(sanitizeEmail("John@Example.COM")).toBe("john@example.com");
    });

    it("strips tags", () => {
      expect(sanitizeEmail("<b>a@b.com</b>")).toBe("a@b.com");
    });
  });

  describe("sanitizePhone", () => {
    it("keeps digits and plus", () => {
      expect(sanitizePhone("+91 85953 55297")).toBe("+91 85953 55297");
    });

    it("removes dangerous characters", () => {
      expect(sanitizePhone("85953<script>55297")).toBe("8595355297");
    });
  });

  describe("sanitizeService", () => {
    it("truncates long service names", () => {
      expect(sanitizeService("a".repeat(200)).length).toBeLessThanOrEqual(100);
    });
  });

  describe("sanitizeMessage", () => {
    it("strips tags from message", () => {
      expect(sanitizeMessage("<p>Hello</p>")).toBe("Hello");
    });
  });

  describe("validateEmail", () => {
    it("accepts valid emails", () => {
      expect(validateEmail("user@example.com")).toBe(true);
      expect(validateEmail("a.b+c@domain.co.in")).toBe(true);
    });

    it("rejects invalid emails", () => {
      expect(validateEmail("not-an-email")).toBe(false);
      expect(validateEmail("@example.com")).toBe(false);
      expect(validateEmail("user@")).toBe(false);
      expect(validateEmail("")).toBe(false);
    });
  });

  describe("validatePhone", () => {
    it("accepts valid phones", () => {
      expect(validatePhone("+91 85953 55297")).toBe(true);
      expect(validatePhone("8595355297")).toBe(true);
    });

    it("counts digits only and permits one leading plus", () => {
      expect(validatePhone("+1234567")).toBe(false);
      expect(validatePhone("++++++++")).toBe(false);
      expect(validatePhone("1234+5678")).toBe(false);
      expect(validatePhone("+12 345-678")).toBe(true);
    });

    it("rejects short phones", () => {
      expect(validatePhone("12345")).toBe(false);
      expect(validatePhone("")).toBe(false);
    });
  });
});
