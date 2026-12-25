// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dopisywane geny tworza ciag x[k+n] = x[k] xor x[k+1]. Po d dniach genotyp to x[d..d+n-1].
// 2. x[k] zapisujemy jako wielomian z^k nad GF(2) modulo z^n = z + 1. Reszta mowi, xor ktorych genow
//    poczatkowych daje x[k].
// 3. z^d liczymy szybkim potegowaniem. Nad GF(2) kwadrat wielomianu to rozsuniecie bitow (bit i -> 2i),
//    wiec jeden krok kosztuje O(n).
// 4. Kolejne z^(d+1), z^(d+2), ... to mnozenie przez z, czyli przesuniecie o 1 i redukcja.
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

typedef bitset<1500> poly;
int n;

void reduce(poly &p){ // z^i = z^(i-n+1) + z^(i-n)
    for(int i=2*n;i>=n;i--) if(p[i]){
        p.flip(i);
        p.flip(i-n);
        p.flip(i-n+1);
    }
}

void solve(){
    ll d;
    string s;
    cin>>n>>d>>s;
    poly x,p;
    for(int i=0;i<n;i++) x[i]=s[i]-'0';
    p[0]=1;
    for(int b=50;b>=0;b--){ // p = z^d
        poly q;
        for(int i=0;i<n;i++) q[2*i]=p[i];
        if(d>>b&1) q<<=1;
        reduce(q);
        p=q;
    }
    for(int i=0;i<n;i++){
        cout<<((p&x).count()&1);
        p<<=1;
        reduce(p);
    }
    cout<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
