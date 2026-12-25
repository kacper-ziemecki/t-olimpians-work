// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wczytujemy elementy od dolu i trzymamy stos. Pierwsze wystapienie symbolu po prostu odkladamy.
// 2. Drugie wystapienie spychamy zamianami w dol az do pary i oba znikaja. Elementy miedzy nimi maja
//    pary dopiero wyzej, wiec kazda taka zamiana i tak jest konieczna (pary sie przeplataja).
// 3. Liczba zamian jest wiec minimalna, a z tresci wynosi najwyzej 1000000, czyli mozna je symulowac.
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

void solve(){
    int n;
    cin >> n;
    vector<int> s,res;
    vector<bool> on(n+1);
    for(int i=0,a;i<2*n;i++){
        cin >> a;
        s.pb(a);
        if(!on[a]){ on[a]=1; continue; }
        int p=s.size()-1;
        while(s[p-1]!=a){                  // zamiana pozycji p i p+1 (liczac od 1)
            swap(s[p],s[p-1]);
            res.pb(p);
            p--;
        }
        s.erase(s.begin()+p-1,s.begin()+p+1);
    }
    cout << res.size() << endl;
    for(int x:res) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
