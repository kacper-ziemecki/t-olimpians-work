// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Budujemy automat Aho-Corasick wszystkich kodow. Stan pamieta najdluzszy sufiks tekstu, ktory jest poczatkiem jakiegos kodu.
// 2. Stan jest zly, gdy konczy sie w nim kod wirusa lub zly jest stan z jego linku.
// 3. Nieskonczony bezpieczny ciag istnieje wtedy, gdy z korzenia mozna dojsc do cyklu omijajac zle stany.
// 4. Cykl wykrywa DFS: trafiamy na stan, ktory jest jeszcze na stosie.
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

const int N = 30005;
int nast[N][2], link_[N], ile = 1;
bool zly[N];
char stan[N]; // 0 - nieodwiedzony, 1 - na stosie, 2 - skonczony

bool cykl(int v){
    stan[v] = 1;
    for(int u : nast[v]){
        if(zly[u] || stan[u] == 2) continue;
        if(stan[u] == 1 || cykl(u)) return true;
    }
    stan[v] = 2;
    return false;
}

void solve(){
    int n;
    cin >> n;
    while(n--){
        string s;
        cin >> s;
        int v = 0;
        for(char c : s){
            int &u = nast[v][c - '0'];
            if(!u) u = ile++;
            v = u;
        }
        zly[v] = true;
    }
    // linki i brakujace przejscia
    queue<int> q;
    for(int u : nast[0]) if(u) q.push(u);
    while(!q.empty()){
        int v = q.front();
        q.pop();
        zly[v] |= zly[link_[v]];
        for(int c = 0; c < 2; c++){
            int &u = nast[v][c], f = nast[link_[v]][c];
            if(u) link_[u] = f, q.push(u);
            else u = f;
        }
    }
    cout << (cykl(0) ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
