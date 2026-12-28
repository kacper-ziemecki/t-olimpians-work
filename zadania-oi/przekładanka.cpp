// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ruch a obraca cykl, a ruch b na pierwszych trzech klockach (x,y,z) daje (z,x,y): z przeskakuje dwa klocki w lewo.
// 2. Budujemy na cyklu ciag 1,2,...: klocek i przesuwamy po 2 w lewo, az stanie za i-1.
// 3. Gdy zostanie jeden klocek pomiedzy (i-1,x,i,y), robimy b dwa razy na (x,i,y) i dostajemy (i,y,x).
// 4. Klopot jest tylko dla 1..n-2,n,n-1. Dla nieparzystego n wszystkie ruchy sa permutacjami parzystymi, wiec
//    sie nie da. Dla parzystego n klocek n okraza caly cykl, przeskakujac po 2 klocki.
// 5. Klocek i potrzebuje najwyzej n-i+1 operacji, wiec razem jest ich okolo n^2/2. Obrot realizujemy w O(1),
//    pamietajac poczatek cyklu.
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

int n,st,a[2005],pos[2005];               // a - cykl, st - indeks pierwszego klocka
vector<pair<short,char>> ops;

// wykonuje k ruchow rodzaju c i skleja sasiednie operacje tego samego rodzaju
void op(int k,char c){
    int mod= c=='a' ? n : 3;
    k=(k%mod+mod)%mod;
    if(!k) return;
    if(c=='a') st=(st-k+n)%n;
    else for(int t=0;t<k;t++){
        int i=st,j=(st+1)%n,l=(st+2)%n,z=a[l];
        a[l]=a[j];
        a[j]=a[i];
        a[i]=z;
        for(int q:{i,j,l}) pos[a[q]]=q;
    }
    if(!ops.empty() && ops.back().second==c){
        k=(ops.back().first+k)%mod;
        ops.pop_back();
        if(!k) return;
    }
    ops.pb({(short)k,c});
}

// obraca cykl tak, zeby klocek x stal na miejscu p (liczonym od 0)
void bring(int x,int p){ op(p-(pos[x]-st+n)%n,'a'); }

void solve(){
    n=rd();
    for(int i=0;i<n;i++) a[i]=rd(), pos[a[i]]=i;
    ops.reserve(n*n/2+2*n+10);
    for(int i=2;i<n;i++)
        while(int d=(pos[i]-pos[i-1]-1+n)%n){
            if(d>1) bring(i,2), op(1,'b');
            else if(i<n-1) bring(i,1), op(2,'b');
            else{
                if(n%2){ cout<<"NIE DA SIE\n"; return; }
                for(int t=0;t<n/2-1;t++) bring(n,2), op(1,'b');
            }
        }
    bring(1,0);
    cout<<ops.size()<<'\n';
    for(size_t i=0;i<ops.size();i++) cout<<ops[i].first<<ops[i].second<<(i+1<ops.size()?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
