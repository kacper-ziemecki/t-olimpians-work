// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. B daje reszte 1 modulo B-1, wiec liczba jest podzielna przez B-1 dokladnie wtedy,
//    gdy podzielna jest suma jej cyfr.
// 2. Niech r to reszta sumy wszystkich cyfr. Gdy r=0, bierzemy wszystkie karteczki,
//    a w przeciwnym razie wystarczy odrzucic jedna karteczke z cyfra r (zawsze jest).
// 3. Najwieksza liczba ma cyfry ulozone nierosnaco, czyli od prawej strony niemalejaco.
//    Cyfre numer k znajdujemy wyszukiwaniem binarnym na sumach prefiksowych.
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
    int b=rd(),q=rd();
    vector<ll> a(b);
    ll s=0;
    for(int i=0;i<b;i++) a[i]=rd(), s+=i*a[i];
    int r=s%(b-1);
    if(r) a[r]--;
    for(int i=1;i<b;i++) a[i]+=a[i-1];
    while(q--){
        ll k=rd();
        if(k>=a[b-1]) cout<<-1<<endl;
        else cout<<upper_bound(a.begin(),a.end(),k)-a.begin()<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
