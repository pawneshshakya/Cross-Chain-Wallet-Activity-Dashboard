import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { useLocalStorage } from "@/hooks/useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => {
    window.localStorage.getItem = vi.fn();
    window.localStorage.setItem = vi.fn();
    window.localStorage.clear();
  });

  it("should return initial value when localStorage is empty", () => {
    (window.localStorage.getItem as any).mockReturnValue(null);

    const { result } = renderHook(() =>
      useLocalStorage("testKey", "defaultValue")
    );

    expect(result.current[0]).toBe("defaultValue");
  });

  it("should return stored value when localStorage has data", () => {
    (window.localStorage.getItem as any).mockReturnValue(
      JSON.stringify("storedValue")
    );

    const { result } = renderHook(() =>
      useLocalStorage("testKey", "defaultValue")
    );

    expect(result.current[0]).toBe("storedValue");
  });

  it("should update localStorage when value changes", () => {
    (window.localStorage.getItem as any).mockReturnValue(null);

    const { result } = renderHook(() => useLocalStorage("testKey", "initial"));

    act(() => {
      result.current[1]("newValue");
    });

    expect(result.current[0]).toBe("newValue");
    expect(window.localStorage.setItem).toHaveBeenCalledWith(
      "testKey",
      JSON.stringify("newValue")
    );
  });

  it("should handle function updates", () => {
    (window.localStorage.getItem as any).mockReturnValue(JSON.stringify(5));

    const { result } = renderHook(() => useLocalStorage("counter", 0));

    act(() => {
      result.current[1]((prev: number) => prev + 1);
    });

    expect(result.current[0]).toBe(6);
  });

  it("should handle object values", () => {
    const initialObject = { name: "test", count: 0 };
    (window.localStorage.getItem as any).mockReturnValue(null);

    const { result } = renderHook(() =>
      useLocalStorage("testObject", initialObject)
    );

    expect(result.current[0]).toEqual(initialObject);

    act(() => {
      result.current[1]({ name: "updated", count: 1 });
    });

    expect(result.current[0]).toEqual({ name: "updated", count: 1 });
  });
});
