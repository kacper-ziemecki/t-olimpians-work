// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jesli wszedzie bierzemy b, wynik to NWD wszystkich b. W przeciwnym razie wynik G dzieli jakies a, wiec G <= 5*10^5.
// 2. G jest dobre, gdy dla kazdej karty G dzieli a lub b. Karty o rownym a mozna skleic, biorac NWD ich b.
// 3. Dla ustalonego G wartosci a niepodzielne przez G tworza przedzialy miedzy kolejnymi wielokrotnosciami G
//    i w kazdym z nich G musi dzielic wszystkie b. Przedzialow jest 5*10^5 / G.
// 4. Przedzial sprawdzamy drzewem przedzialowym z NWD (wystarczy podzielnosc kolejnych wezlow przez G).
// 5. Kandydatow przegladamy malejaco, ale tylko tych, ktorzy dziela a lub b pierwszej karty.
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

const int S=1<<19,M=500000;
ll t[2*S];

void solve(){
    int n=rd();
    ll a1=0,b1=0,all=0;
    for(int i=0;i<n;i++){
        ll a=rd(),b=rd();
        if(!i) a1=a, b1=b;
        t[a+S]=__gcd(t[a+S],b);
        all=__gcd(all,b);
    }
    for(int i=S-1;i;i--) t[i]=__gcd(t[2*i],t[2*i+1]);
    // czy g dzieli wszystkie b dla a z przedzialu [l,r)
    auto ok=[&](int l,int r,int g){
        for(l+=S,r+=S;l<r;l/=2,r/=2){
            if(l&1 && t[l++]%g) return false;
            if(r&1 && t[--r]%g) return false;
        }
        return true;
    };
    for(int g=M;g>all;g--){
        if(a1%g && b1%g) continue;
        bool good=true;
        for(int x=0;x<=M && good;x+=g) good=ok(x+1,min(x+g,M+1),g);
        if(good){
            cout << g << endl;
            return;
        }
    }
    cout << all << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
