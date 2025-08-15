class Member{
    memberId:number;
    name:string;
    contact:string;
    borrowedItems: LibraryItem[]=[];

    constructor(memberId:number,name:string,contact:string){
        this.memberId=memberId;
        this.name=name;
        this.contact=contact;
    }

    getDetails():string{
        return `MemberId: ${this.memberId} | Name: ${this.name} | Contact: ${this.contact} | BorrowedItems: ${this.borrowedItems}`;
    }
}



abstract class LibraryItem{
    id: number;
    title:string;
    isAvailable:boolean;

    constructor(id:number,title:string,isAvailable:boolean){
        this.id=id;
        this.title=title;
        this.isAvailable=isAvailable;
    }

    borrowItem():void{
        this.isAvailable=false;
    }

    returnItem():void{
        this.isAvailable=true;
    }

    abstract calculateLateFee(daysOverdue:number):number;
    abstract getLoanPeriod():number;
    abstract getItemType():string;
}



class Book extends LibraryItem{
    author:string;

    constructor(id:number,title:string,isAvailable:boolean,author:string){
        super(id,title,isAvailable);
        this.author=author;
    }

    getLoanPeriod(): number {
        return 30;
    }

    calculateLateFee(daysOverdue: number): number {
        return daysOverdue*10000;
    }

    getItemType(): string {
        return `Book`
    }
}



class Magazine extends LibraryItem{
    issueNumber:number;

    constructor(id:number,title:string,isAvailable:boolean,issueNumber:number){
        super(id,title,isAvailable);
        this.issueNumber=issueNumber;
    }

    getLoanPeriod(): number {
        return 7;
    }

    calculateLateFee(daysOverdue: number): number {
        return daysOverdue*5000;
    }

    getItemType(): string {
        return `Magazine`;
    }
}



class Loan{
    loanId:number;
    member:Member;
    item:LibraryItem;
    dueDate:Date;
    isReturned:boolean;

    constructor(loanId:number,member:Member,item:LibraryItem,dueDate:Date,isReturned:boolean){
        this.loanId=loanId;
        this.member=member;
        this.item=item;
        this.dueDate=dueDate;
        this.isReturned=isReturned;
    }

    getDetails():string{
        return `LoanId: ${this.loanId} | Member: ${this.member} | Item: ${this.item} | DueDate: ${this.dueDate.toDateString()} | IsReturned: ${this.isReturned}`;
    }
}



class Library{
    items:LibraryItem[]=[];
    members:Member[]=[];
    loans:Loan[]=[];

    addItem(item:LibraryItem):void{
        this.items.push(item);
    }

    addMember(name:string,contact:string):Member{
        const id=this.members.length+1;
        const member=new Member(id,name,contact);
        this.members.push(member);
        return member;
    }

    borrowItem(memberId:number,itemId:number):Loan | null{
        const member=this.members.find(m=>m.memberId===memberId);
        const item=this.items.find(i=>i.id===itemId);
        if(!member || !item || !item.isAvailable){
            console.log(`Khong the muon tai lieu`);
            return null;
        }
        item.borrowItem();
        member.borrowedItems.push(item);
        const dueDate=new Date();
        dueDate.setDate(dueDate.getDate() + item.getLoanPeriod());
        const id=this.loans.length+1;
        const loan=new Loan(id,member,item,dueDate,false);
        this.loans.push(loan);
        return loan;
    }

    returnItem(itemId:number):number{
        const loan =this.loans.find(l=>l.item.id===itemId && !l.isReturned);
        if(!loan){
            return 0;
        }
        loan.isReturned=true;
        loan.item.returnItem();
        loan.member.borrowedItems=loan.member.borrowedItems.filter(i=> i.id!==itemId);
        const today=new Date();
        const daysOverdue=Math.max(0,Math.ceil((today.getTime() - loan.dueDate.getTime()) / (1000*36*24)));
        return loan.item.calculateLateFee(daysOverdue);
    }

    listAvailable():void{
        const available=this.items.filter(i=>i.isAvailable);
        console.log(`Tai lieu co san: `);
        available.forEach(item=>{
            console.log(`${item.id} | ${item.title} | ${item.getItemType()}`);
        })
    }

    listMemberLoans(memberId:number):void{
        const member=this.members.find(mem=>mem.memberId===memberId);
        if(!member){
            return;
        }
        const loans=this.loans.filter(l=>l.member.memberId === memberId && !l.isReturned);
        console.log(`Tai lieu dang muon cua ${member.name}: `, loans.map(l=>l.item.title));
    }

    calculateTotalLateFees():number{
        return this.loans.reduce((sum,loan)=>{
            if(loan.isReturned){
                const daysOverdue=Math.max(0, Math.ceil((new Date().getTime() - loan.dueDate.getTime())/(1000*36*24)));
                return sum + loan.item.calculateLateFee(daysOverdue);
            }
            return sum;
        },0);
    }

    getItemTypeCount():void{
        const count = this.items.reduce((acc,item)=>{
            acc[item.getItemType()]=(acc[item.getItemType()] || 0)+1;
            return acc;
        }, {} as Record<string, number>);
        console.log(`So luong tung loai: ${count}`);
    }

    updateItemTitle(itemId:number,newTitle:string):void{
        const index=this.items.findIndex(i=>i.id===itemId);
        if(index>=0){
            this.items[index].title=newTitle;
        }
    }

    findEntityById<T extends { id?: number; memberId?: number }>(collection: T[], id: number): T | undefined {
        return collection.find(e => (e as any).id === id || (e as any).memberId === id);
    }
}



const library= new Library();

function main(){
    let exit = false;
    while(!exit){
        const choice = prompt(`Chon chuc nang: 
            1. Them thanh vien
            2. Them tai lieu moi
            3. Muon tai lieu
            4. Tra lai tai lieu
            5. Hien thi danh sach tai lieu co san
            6. Hien thi danh sach tai lieu dang muon cua mot thanh vien
            7. Tinh va hien thi tong phi phat da thu
            8. Thong ke so luong tung loai tai lieu
            9. Cap nhat tieu de mot tai lieu
            10. Tim kiem thanh vien hoac tai lieu theo ID
            11. Thoat chuong trinh`
        );
        switch(choice){
            case "1": 
                const name=prompt(`Vui long nhap ten thanh vien muon nhap vao: `);
                const contact=prompt(`Vui long nhap email hoac so dien thoai de lien he: `);
                if(name && contact){
                    library.addMember(name,contact);
                    alert(`Them thanh cong`)
                }
                break;
            case "2":
                const id=Number(prompt(`Vui long nhap id cua sach: `));
                const title=prompt(`Vui long nhap tieu de cua sach: `);
                const isAvailable=true;
                const type=prompt(`Vui long chon loai tai lieu muon them vao (Book or Magazine): `);
                if(type==="Book"){
                    const author=prompt(`Vui long nhap ten tac gia: `);
                    if(id && title && author){
                        const item=new Book(id,title,isAvailable,author);
                        library.addItem(item);
                        alert(`Them thanh cong`);
                    }
                }else if(type==="Magazine"){
                    const issueNumber=Number(prompt(`Vui long nhap so ky phat hanh: `));
                    if(id && title && issueNumber){
                        const item= new Magazine(id,title,isAvailable,issueNumber);
                        library.addItem(item);
                        alert(`Them thanh cong`);
                    }
                }else{
                    alert(`Sai dinh dang`);
                }
                break;
            case "3":
                const memberId=Number(prompt(`Vui long nhap id khach hang: `));
                const itemId=Number(prompt(`Vui long nhap id sach muon muon`));
                if(memberId && itemId){
                    library.borrowItem(memberId,itemId);
                    alert(`Muon thanh cong`);
                }
                break;
            case "4":
                const itemID=Number(prompt(`Vui long nhap id sach muon tra`)); 
                if(itemID){
                    library.returnItem(itemID);
                    alert(`Tra sach thanh cong`);
                }
                break;
            case "5":
                library.listAvailable();
                break;
            case "6":
                const memberID=Number(prompt(`Vui long nhap id thanh vien muon kiem tra tai lieu dang muon: `));
                if(memberID){
                    library.listMemberLoans(memberID);
                }
                break;
            case "7":  
                console.log(library.calculateTotalLateFees());
                break;
            case "8":
                library.getItemTypeCount();
                break;
            case "9":
                const item=Number(prompt(`Vui long nhap id tai lieu muon thay doi tieu de: `));
                const newTitle=prompt(`Vui long nhap tieu de moi: `);
                if(item && newTitle){
                    library.updateItemTitle(item,newTitle);
                    alert(`Thay doi thanh cong`);
                }
                break;
            case "10":
                const check=prompt(`Vui long lua chon loai tim kiem theo id thanh vien hay id tai lieu (thanh vien | tai lieu): `);
                if(check==="thanh vien"){
                    const ID=Number(prompt(`Vui long nhap id muon tim kiem: `));
                    console.log(library.findEntityById(library.members,ID));
                }
                if(check === "tai lieu"){
                    const ID=Number(prompt(`Vui long nhap id muon tim kiem: `));
                    console.log(library.findEntityById(library.items,ID));
                }
                break;
            case "11":
                exit=true;
                break;
            default:
                alert(`Lua chon khong hop le, vui long nhap lai!`);
        }
    }
}