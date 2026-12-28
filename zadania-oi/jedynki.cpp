// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zliczamy osobno liczby x<=n z samotna pierwsza jedynka i z samotna ostatnia, a potegi dwojki odejmujemy raz.
//    Niech L = liczba cyfr n.
// 2. Pierwsza jedynka jest samotna, gdy x=1 lub zapis zaczyna sie od "10". Takich x jest:
//    2^(L-1), gdy n zaczyna sie od "11" (lub n=1), a w przeciwnym razie n-2^(L-2)+1.
// 3. Ostatnia jest samotna, gdy x=2^j*y, gdzie y=1 (mod 4). Suma po j z (floor(n/2^j)+3)/4 daje
//    ceil(n/2) - (liczba jedynek n) + L - Z, gdzie Z = suma (dlugosc-1) po blokach zer n.
// 4. Potegi dwojki odejmuja L, wiec wynik to: (wartosc z p.2) + floor(n/2) + (mala stala).
// 5. Duze liczby dodajemy na blokach cyfr: w bloku stalych cyfr przeniesienie stabilizuje sie po 1-2 krokach,
//    a reszta bloku ma te sama cyfre. Stala ujemna to po prostu cyfry -1.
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
typedef pair<int,int> pii;

// szybkie wczytywanie nieujemnych liczb calkowitych
template<class T=int> T rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    T x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

typedef vector<pii> Num;                  // bloki (dlugosc, cyfra) od najmniej znaczacych

Num add(Num a,Num b){
    Num r;
    size_t i=0,j=0;
    const int INF=2000000000;
    int carry=0;
    while(true){
        while(i<a.size() && !a[i].first) i++;
        while(j<b.size() && !b[j].first) j++;
        if(i==a.size() && j==b.size() && !carry) break;
        int len=INF,s=carry;
        if(i<a.size()) len=min(len,a[i].first), s+=a[i].second;
        if(j<b.size()) len=min(len,b[j].first), s+=b[j].second;
        int bit=s&1,next=(s-bit)/2;
        if(next!=carry) len=1;            // przeniesienie sie zmienia, wiec liczymy tylko jedna cyfre
        carry=next;
        if(!r.empty() && r.back().second==bit) r.back().first+=len;
        else r.pb({len,bit});
        if(i<a.size()) a[i].first-=len;
        if(j<b.size()) b[j].first-=len;
    }
    while(!r.empty() && !r.back().second) r.pop_back();
    return r;
}

void solve(){
    int k=rd(),L=0;
    Num n(k);
    for(int i=0;i<k;i++) n[k-1-i]={rd(),i%2==0}, L+=n[k-1-i].first;
    ll c=n[0].second;                         // ceil(n/2)-floor(n/2)
    for(auto& b:n) c-= b.second ? b.first : b.first-1;
    Num half=n,first={{L-1,0},{1,1}};
    half[0].first--;
    if(k>1 && n[k-1].first==1){              // zapis zaczyna sie od "10": n-2^(L-2)+1
        first=n;
        first[k-2].first--;
        c++;
    }
    Num rest;                             // stala c jako ciag cyfr ze znakiem
    for(ll x=abs(c);x;x/=2) rest.pb({1,x%2 ? (c<0?-1:1) : 0});
    Num r=add(add(first,half),rest);
    cout<<r.size()<<'\n';
    for(int i=(int)r.size()-1;i>=0;i--) cout<<r[i].first<<(i?' ':'\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
