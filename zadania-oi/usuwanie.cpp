// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dwie liczby maja parzysta sume wtedy i tylko wtedy, gdy sa tej samej parzystosci.
// 2. Liczby nieparzyste laczymy w pary miedzy soba, parzyste tez; z kazdej grupy zostaje najwyzej jedna liczba (gdy grupa jest nieparzystej wielkosci).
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
    ll a = rd(), b = rd();
    ll odd = (b + 1) / 2 - a / 2;   // nieparzyste z [a, b]
    ll even = (b - a + 1) - odd;
    cout << odd - odd % 2 + even - even % 2 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
