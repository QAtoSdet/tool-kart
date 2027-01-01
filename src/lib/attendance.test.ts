import{describe,it,expect}from"vitest";import{attendance}from"./attendance";
describe("attendance",()=>{
 it("percent and classes to attend for 75%",()=>{const r=attendance(30,50,75)!;expect(r.percent).toBe(60);expect(r.meetsTarget).toBe(false);expect(r.classesToAttend).toBe(30);expect((30+30)/(50+30)*100).toBe(75);});
 it("classes can miss above target",()=>{const r=attendance(45,50,75)!;expect(r.percent).toBe(90);expect(r.classesCanMiss).toBe(10);expect(45/60*100).toBe(75);});
 it("remaining classes plan",()=>{const r=attendance(30,50,75,40)!;expect(r.neededOfRemaining).toBe(38);expect(r.canMissOfRemaining).toBe(2);});
 it("impossible remaining",()=>{expect(attendance(10,50,75,10)!.neededOfRemaining).toBeNull();});
 it("invalid inputs",()=>{expect(attendance(60,50,75)).toBeNull();expect(attendance(1,0,75)).toBeNull();expect(attendance(1,2,0)).toBeNull();});
});
