// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Lampka swieci kolorem i, gdy jest podzielna przez p_i i przez zadna pozniejsza liczbe. Liczby sa
//    wzglednie pierwsze, wiec C_i = (p_{i+1}-1)*...*(p_n-1) / (p_i*p_{i+1}*...*p_n).
// 2. Idziemy od konca: licznik domnazamy przez p_{i+1}-1, a mianownik przez p_i.
// 3. Skracanie robimy na czynnikach: nowy czynnik licznika skracamy z kazdym czynnikiem mianownika i na
//    odwrot. Iloczyn tych NWD dzieli nowy czynnik, wiec duza liczbe dzielimy tylko raz przez mala.
// 4. Duze liczby w systemie 10^9. Gdy ktores pozniejsze p=1, wynik to 0/1.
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

typedef vector<unsigned> big;              // od najmniej znaczacej cyfry, system 10^9
const unsigned B=1000000000;
void mul(big &a,unsigned x){
    unsigned long long c=0;
    for(auto &d:a){ c+=(unsigned long long)d*x; d=c%B; c/=B; }
    if(c) a.pb(c);
}
void divide(big &a,unsigned x){
    unsigned long long r=0;
    for(int i=a.size()-1;i>=0;i--){ r=r*B+a[i]; a[i]=r/x; r%=x; }
    while(a.size()>1 && !a.back()) a.pop_back();
}
void app(string &s,const big &a){
    s+=to_string(a.back());
    for(int i=(int)a.size()-2;i>=0;i--){
        string t=to_string(a[i]);
        s.append(9-t.size(),'0');
        s+=t;
    }
}
// dokladny nowy czynnik q do liczby A, skracajac go z czynnikami f drugiej liczby F
void put(unsigned q,big &A,vector<unsigned> &fa,big &F,vector<unsigned> &f){
    unsigned G=1;
    for(auto &d:f) if(d>1 && q>1){
        unsigned g=__gcd(d,q);
        d/=g; q/=g; G*=g;
    }
    if(G>1) divide(F,G);
    mul(A,q);
    fa.pb(q);
}

void solve(){
    int n;
    cin >> n;
    vector<unsigned> p(n),fl,fm;
    for(auto &x:p) cin >> x;
    big L={1},M={1};
    vector<string> res(n,"0/1");
    for(int i=n-1;i>=0;i--){
        if(i<n-1){
            if(p[i+1]==1) break;           // dalej licznik jest rowny 0
            put(p[i+1]-1,L,fl,M,fm);
        }
        put(p[i],M,fm,L,fl);
        res[i].clear();
        app(res[i],L);
        res[i]+='/';
        app(res[i],M);
    }
    for(auto &s:res) cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
