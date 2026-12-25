// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Taksowka o zasiegu x, zabierajac Bajtazara z miejsca pos<d, najpierw jedzie do niego d-pos, a potem przewozi go
//    o x-(d-pos).
// 2. Za baza zasieg tez trzeba zuzyc na dojazd, wiec od bazy do celu najlepiej dojechac jedna taksowka
//    o zasiegu >= m-d. Rezerwujemy najmniejsza taka. Jesli jej nie ma, wynik to 0.
// 3. Pozostale taksowki bierzemy od najwiekszej: duzy zasieg najbardziej oplaca sie na poczatku.
// 4. Po kazdej sprawdzamy, czy zarezerwowana taksowka zdola juz dokonczyc trase.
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
ll rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    ll x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

void solve(){
    ll m=rd(),d=rd();
    int n=rd();
    vector<ll> x(n);
    for(ll& a:x) a=rd();
    sort(x.rbegin(),x.rend());
    int r=-1;
    for(int i=0;i<n;i++) if(x[i]>=m-d) r=i;
    if(r<0){ cout<<"0\n"; return; }
    ll pos=0;
    int cnt=0;
    // czy zarezerwowana taksowka dowiezie z pos do celu
    auto finish=[&](){ return pos>=d || x[r]-(d-pos)>=m-pos; };
    for(int i=0;i<n && !finish();i++) if(i!=r){
        if(x[i]<=d-pos) break;
        pos+=x[i]-(d-pos);
        cnt++;
        if(pos>=m){ cout<<cnt<<'\n'; return; }
    }
    cout<<(finish() ? cnt+1 : 0)<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
