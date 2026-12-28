// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pytania f znaja tylko roznice, a one sa takie same po zamianie x na n+1-x. Dla n>=2 potrzeba wiec
//    co najmniej jednego pytania g, i jedno wystarczy: gdy znamy pozycje liczb 1 i n, porownujemy je.
// 2. Szukamy pozycji skrajnych wartosci zbioru tworzacego ciag arytmetyczny o roznicy d (na poczatku calosc, d=1).
// 3. Pytaniem f(i,j,2d) z ustalonym i dzielimy zbior na wyrazy parzyste i nieparzyste - dwa ciagi o roznicy 2d.
//    Rekurencyjnie znajdujemy ich skrajne wyrazy.
// 4. Skrajne wyrazy calosci sa wsrod tych czterech, a para (min,max) jako jedyna ma roznice podzielna przez
//    (dlugosc-1)*d. Razem O(n log n) pytan f.
#include<bits/stdc++.h>
#include "cgdzlib.h"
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

typedef pair<int,int> pii;

// pozycje najmniejszej i najwiekszej wartosci (w nieznanej kolejnosci) w ciagu o roznicy d
pii ends(const vector<int>& v,int d){
    if(v.size()==1) return {v[0],v[0]};
    vector<int> a,b;
    for(int x:v) (f(v[0],x,2*d) ? a : b).pb(x);
    auto [a1,a2]=ends(a,2*d);
    auto [b1,b2]=ends(b,2*d);
    int c[4]={a1,a2,b1,b2},len=(v.size()-1)*d;
    for(int i=0;i<4;i++) for(int j=0;j<i;j++)
        if(c[i]!=c[j] && f(c[i],c[j],len)) return {c[i],c[j]};
    return {0,0};
}

void solve(){
    int n=inicjuj();
    vector<int> v(n);
    iota(v.begin(),v.end(),1);
    auto [x,y]=ends(v,1);
    odpowiedz(n==1 || g(y,x) ? x : y);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
