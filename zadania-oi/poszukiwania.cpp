// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. T(K) = najwieksza liczba pieter, dla ktorej wystarczy K bajtalarow. Dla K<max(a,b) nie wolno zapytac, wiec T(K)=1.
// 2. Po odpowiedzi "tak" zostaje K-a, po "nie" K-b, wiec T(K)=T(K-a)+T(K-b).
// 3. Najgorszy koszt dla n pieter to najmniejsze K, dla ktorego T(K)>=n (K jest rzedu 3*10^5).
// 4. Przed kazdym pytaniem zmniejszamy K do najmniejszego wystarczajacego dla aktualnej liczby pieter.
// 5. Pytamy tak, by czesc "tak" miala co najwyzej T(K-a) pieter, a czesc "nie" co najwyzej T(K-b).
#include<bits/stdc++.h>
#include "poslib.h"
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

void solve(){
    int n,a,b;
    inicjuj(&n,&a,&b);
    vector<int> T;
    do{
        int K=T.size();
        T.pb(K<max(a,b) ? 1 : T[K-a]+T[K-b]);
    }while(T.back()<n);
    int K=T.size()-1,lo=1,hi=n;
    while(lo<hi){
        int len=hi-lo+1;
        while(K>0 && T[K-1]>=len) K--;
        int yes=min(len-1,T[K-a]);        // tyle najwyzszych pieter odpowiada "tak"
        int x=hi-yes;
        if(pytaj('W',x)) lo=x+1, K-=a;
        else hi=x, K-=b;
    }
    odpowiedz(lo);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
