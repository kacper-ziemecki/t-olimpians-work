// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zadowolenie lasucha zalezy tylko od wyborow jego i dwoch sasiadow: porownujemy c[i] (lub polowe, gdy lewy sasiad
//    je ten sam tort) z c[i+1] (lub polowa, gdy wybral go prawy sasiad).
// 2. Programowanie dynamiczne po stanach (wybor i, wybor i+1), osobno dla kazdego z 4 stanow poczatkowych, bo stol jest
//    okragly. Po n krokach musimy wrocic do stanu poczatkowego.
// 3. Wystarczy pamietac bitowo, ktore stany sa osiagalne (16 bitow na lasucha), a wynik odtworzyc od konca.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

int n,c[1000005];
unsigned short reach_[1000005];  // bit 4*s+t: ze stanu s na poczatku mozna dojsc do stanu t=(d[i],d[i+1])
bool d[1000005];                 // d=0 - tort i, d=1 - tort i+1

// wybory lasuchow i-1, i, i+1 to a, b, e; porownujemy podwojone porcje
bool ok(int i,int a,int b,int e){
    ll x=2LL*c[i]/(1+(a==1)),y=2LL*c[(i+1)%n]/(1+(e==0));
    return b ? y>=x : x>=y;
}

void solve(){
    n=rd();
    for(int i=0;i<n;i++) c[i]=rd();
    for(int s=0;s<4;s++) reach_[0]|=1<<(5*s);
    // przejscie z pary (i-1,i) do (i,i+1) sprawdza lasucha i
    for(int i=1;i<=n;i++) for(int a=0;a<2;a++) for(int b=0;b<2;b++) for(int e=0;e<2;e++) if(ok(i%n,a,b,e))
        for(int s=0;s<4;s++) if(reach_[i-1]>>(4*s+2*a+b)&1) reach_[i]|=1<<(4*s+2*b+e);
    for(int s=0;s<4;s++) if(reach_[n]>>(5*s)&1){
        int b=s>>1,e=s&1;  // wybory lasuchow i, i+1
        for(int i=n;i>=1;i--){
            int a=0;
            if(!(reach_[i-1]>>(4*s+b)&1) || !ok(i%n,0,b,e)) a=1;
            d[i-1]=a;
            e=b, b=a;
        }
        for(int i=0;i<n;i++) cout<<(d[i] ? (i+1)%n : i)+1<<(i+1<n ? ' ' : '\n');
        return;
    }
    cout<<"NIE\n";
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
